const prisma = require("../config/prisma");

// POST /api/inventory/stock-in
// Receiving new stock creates a new batch (FIFO queue entry)
async function stockIn(req, res) {
  try {
    const { productId, branchId, batchNumber, quantity, costPrice, expiryDate } = req.body;

    if (!productId || !branchId || !quantity || !costPrice) {
      return res.status(400).json({ error: "productId, branchId, quantity, costPrice are required" });
    }

    const batch = await prisma.inventoryBatch.create({
      data: {
        productId,
        branchId,
        batchNumber: batchNumber || `BATCH-${Date.now()}`,
        quantity,
        costPrice,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      },
    });

    await prisma.stockMovement.create({
      data: {
        productId,
        batchId: batch.id,
        branchId,
        type: "STOCK_IN",
        quantity,
        note: "Stock received",
      },
    });

    return res.status(201).json({ batch });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to stock in" });
  }
}

// POST /api/inventory/stock-out
// Deducts stock using FIFO: oldest batch consumed first
// Optionally linked to a jobCardId (parts used in a repair)
async function stockOut(req, res) {
  try {
    const { productId, branchId, quantity, jobCardId, note } = req.body;

    if (!productId || !branchId || !quantity) {
      return res.status(400).json({ error: "productId, branchId, quantity are required" });
    }

    // fetch batches for this product+branch, oldest first (FIFO), that still have stock left
    const batches = await prisma.inventoryBatch.findMany({
      where: { productId, branchId },
      orderBy: { receivedAt: "asc" },
    });

    let remainingToDeduct = quantity;
    const movements = [];

    for (const batch of batches) {
      if (remainingToDeduct <= 0) break;

      const availableInBatch = batch.quantity - batch.quantityUsed;
      if (availableInBatch <= 0) continue;

      const deductFromThisBatch = Math.min(availableInBatch, remainingToDeduct);

      await prisma.inventoryBatch.update({
        where: { id: batch.id },
        data: { quantityUsed: batch.quantityUsed + deductFromThisBatch },
      });

      const movement = await prisma.stockMovement.create({
        data: {
          productId,
          batchId: batch.id,
          branchId,
          jobCardId: jobCardId || null,
          type: jobCardId ? "JOB_CARD_DEDUCTION" : "STOCK_OUT",
          quantity: deductFromThisBatch,
          note: note || null,
        },
      });

      movements.push(movement);
      remainingToDeduct -= deductFromThisBatch;
    }

    if (remainingToDeduct > 0) {
      return res.status(400).json({
        error: `Insufficient stock. Short by ${remainingToDeduct} units.`,
        partiallyDeducted: movements,
      });
    }

    return res.status(201).json({ message: "Stock deducted (FIFO)", movements });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to stock out" });
  }
}

// GET /api/inventory/low-stock
async function getLowStock(req, res) {
  try {
    const { garageId } = req.user;

    const products = await prisma.product.findMany({
      where: { garageId },
      include: { batches: true },
    });

    const lowStockProducts = products
      .map((p) => {
        const totalAvailable = p.batches.reduce((sum, b) => sum + (b.quantity - b.quantityUsed), 0);
        return { id: p.id, sku: p.sku, name: p.name, reorderLevel: p.reorderLevel, totalAvailable };
      })
      .filter((p) => p.totalAvailable <= p.reorderLevel);

    return res.json({ lowStockProducts });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch low stock" });
  }
}

module.exports = { stockIn, stockOut, getLowStock };