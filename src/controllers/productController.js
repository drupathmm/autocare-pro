const prisma = require("../config/prisma");

// POST /api/products
async function createProduct(req, res) {
  try {
    const { garageId } = req.user;
    const { categoryId, sku, name, unit, reorderLevel } = req.body;

    if (!sku || !name) return res.status(400).json({ error: "sku and name are required" });

    const existing = await prisma.product.findUnique({ where: { sku } });
    if (existing) return res.status(409).json({ error: "SKU already exists" });

    const product = await prisma.product.create({
      data: { garageId, categoryId: categoryId || null, sku, name, unit, reorderLevel },
    });

    return res.status(201).json({ product });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create product" });
  }
}

// GET /api/products
async function getProducts(req, res) {
  try {
    const { garageId } = req.user;
    const products = await prisma.product.findMany({
      where: { garageId },
      include: { category: true },
    });
    return res.json({ products });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch products" });
  }
}

// GET /api/products/:id/stock
// shows current stock across all branches, grouped by batch (FIFO order)
async function getProductStock(req, res) {
  try {
    const { id } = req.params;

    const batches = await prisma.inventoryBatch.findMany({
      where: { productId: id },
      orderBy: { receivedAt: "asc" }, // FIFO: oldest batch first
    });

    const stockByBranch = {};
    let totalAvailable = 0;

    for (const batch of batches) {
      const available = batch.quantity - batch.quantityUsed;
      totalAvailable += available;
      if (!stockByBranch[batch.branchId]) stockByBranch[batch.branchId] = 0;
      stockByBranch[batch.branchId] += available;
    }

    return res.json({ totalAvailable, stockByBranch, batches });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch stock" });
  }
}

module.exports = { createProduct, getProducts, getProductStock };