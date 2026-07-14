const prisma = require("../config/prisma");

// POST /api/purchase-orders
async function createPurchaseOrder(req, res) {
  try {
    const { garageId } = req.user;
    const { supplierId, items } = req.body;

    if (!supplierId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "supplierId and items[] are required" });
    }

    const po = await prisma.purchaseOrder.create({
      data: {
        garageId,
        supplierId,
        status: "DRAFT",
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitCost: i.unitCost,
          })),
        },
      },
      include: { items: true, supplier: true },
    });

    return res.status(201).json({ purchaseOrder: po });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create purchase order" });
  }
}

// GET /api/purchase-orders
async function getPurchaseOrders(req, res) {
  try {
    const { garageId } = req.user;
    const purchaseOrders = await prisma.purchaseOrder.findMany({
      where: { garageId },
      include: { supplier: true, items: true },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ purchaseOrders });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch purchase orders" });
  }
}

// PUT /api/purchase-orders/:id/mark-ordered
async function markOrdered(req, res) {
  try {
    const { id } = req.params;
    const po = await prisma.purchaseOrder.update({
      where: { id },
      data: { status: "ORDERED", orderedAt: new Date() },
    });
    return res.json({ purchaseOrder: po });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update purchase order" });
  }
}

// PUT /api/purchase-orders/:id/receive
// Marks PO received AND automatically creates inventory batches (stock in) for each item
async function receivePurchaseOrder(req, res) {
  try {
    const { id } = req.params;
    const { branchId } = req.body;

    if (!branchId) return res.status(400).json({ error: "branchId is required to receive stock into" });

    const po = await prisma.purchaseOrder.findUnique({ where: { id }, include: { items: true } });
    if (!po) return res.status(404).json({ error: "Purchase order not found" });

    for (const item of po.items) {
      const batch = await prisma.inventoryBatch.create({
        data: {
          productId: item.productId,
          branchId,
          batchNumber: `PO-${po.id.slice(-6)}-${item.productId.slice(-4)}`,
          quantity: item.quantity,
          costPrice: item.unitCost,
        },
      });

      await prisma.stockMovement.create({
        data: {
          productId: item.productId,
          batchId: batch.id,
          branchId,
          type: "STOCK_IN",
          quantity: item.quantity,
          note: `Received from PO ${po.id}`,
        },
      });
    }

    const updatedPo = await prisma.purchaseOrder.update({
      where: { id },
      data: { status: "RECEIVED" },
      include: { items: true, supplier: true },
    });

    return res.json({ purchaseOrder: updatedPo });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to receive purchase order" });
  }
}

module.exports = { createPurchaseOrder, getPurchaseOrders, markOrdered, receivePurchaseOrder };