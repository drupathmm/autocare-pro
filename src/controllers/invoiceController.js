const prisma = require("../config/prisma");

// POST /api/invoices
// Creates invoice from a completed job card, deducts stock (FIFO) for each item automatically
async function createInvoice(req, res) {
  try {
    const { branchId, jobCardId, customerId, laborCost, items } = req.body;

    if (!branchId || !jobCardId || !customerId || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: "branchId, jobCardId, customerId, items[] are required" });
    }

    const itemsTotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const totalAmount = itemsTotal + (laborCost || 0);

    const invoice = await prisma.invoice.create({
      data: {
        branchId,
        jobCardId,
        customerId,
        laborCost: laborCost || 0,
        totalAmount,
        status: "UNPAID",
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
        },
      },
      include: { items: true },
    });

    // deduct stock FIFO for each item (parts actually consumed)
    for (const item of items) {
      let remaining = item.quantity;
      const batches = await prisma.inventoryBatch.findMany({
        where: { productId: item.productId, branchId },
        orderBy: { receivedAt: "asc" },
      });

      for (const batch of batches) {
        if (remaining <= 0) break;
        const available = batch.quantity - batch.quantityUsed;
        if (available <= 0) continue;

        const deduct = Math.min(available, remaining);
        await prisma.inventoryBatch.update({
          where: { id: batch.id },
          data: { quantityUsed: batch.quantityUsed + deduct },
        });
        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            batchId: batch.id,
            branchId,
            jobCardId,
            type: "JOB_CARD_DEDUCTION",
            quantity: deduct,
            note: "Deducted at invoicing",
          },
        });
        remaining -= deduct;
      }
    }

    await prisma.jobCard.update({
      where: { id: jobCardId },
      data: { status: "COMPLETED" },
    });

    return res.status(201).json({ invoice });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create invoice" });
  }
}

// GET /api/invoices/:id
async function getInvoiceById(req, res) {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, payments: true, customer: true },
    });
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });
    return res.json({ invoice });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch invoice" });
  }
}

// POST /api/invoices/:id/payments
async function recordPayment(req, res) {
  try {
    const { id } = req.params;
    const { amount, method } = req.body;

    if (!amount || !method) return res.status(400).json({ error: "amount and method are required" });

    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });

    const payment = await prisma.payment.create({
      data: { invoiceId: id, amount, method },
    });

    const newPaidAmount = Number(invoice.paidAmount) + Number(amount);
    const newStatus = newPaidAmount >= Number(invoice.totalAmount) ? "PAID" : "PARTIALLY_PAID";

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: { paidAmount: newPaidAmount, status: newStatus },
    });

    if (newStatus === "PAID") {
      await prisma.jobCard.update({
        where: { id: invoice.jobCardId },
        data: { status: "CLOSED" },
      });
    }

    return res.status(201).json({ payment, invoice: updatedInvoice });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to record payment" });
  }
}

module.exports = { createInvoice, getInvoiceById, recordPayment };