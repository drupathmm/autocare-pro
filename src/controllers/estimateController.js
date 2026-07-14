const prisma = require("../config/prisma");

// POST /api/estimates
// Creates an estimate for a job card, with line items (parts + labor)
async function createEstimate(req, res) {
  try {
    const { branchId, jobCardId, customerId, laborCost, items } = req.body;

    if (!branchId || !jobCardId || !customerId || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: "branchId, jobCardId, customerId, items[] are required" });
    }

    const itemsTotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const totalCost = itemsTotal + (laborCost || 0);

    const estimate = await prisma.estimate.create({
      data: {
        branchId,
        jobCardId,
        customerId,
        laborCost: laborCost || 0,
        totalCost,
        status: "PENDING",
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

    await prisma.jobCard.update({
      where: { id: jobCardId },
      data: { status: "ESTIMATE_PENDING" },
    });

    return res.status(201).json({ estimate });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create estimate" });
  }
}

// GET /api/estimates/:id
async function getEstimateById(req, res) {
  try {
    const { id } = req.params;
    const estimate = await prisma.estimate.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, customer: true, jobCard: true },
    });
    if (!estimate) return res.status(404).json({ error: "Estimate not found" });
    return res.json({ estimate });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch estimate" });
  }
}

// PUT /api/estimates/:id/approve
// Customer approves the estimate -> job card moves to IN_REPAIR
async function approveEstimate(req, res) {
  try {
    const { id } = req.params;

    const estimate = await prisma.estimate.update({
      where: { id },
      data: { status: "APPROVED" },
    });

    await prisma.jobCard.update({
      where: { id: estimate.jobCardId },
      data: { status: "IN_REPAIR" },
    });

    return res.json({ estimate });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to approve estimate" });
  }
}

// PUT /api/estimates/:id/reject
async function rejectEstimate(req, res) {
  try {
    const { id } = req.params;
    const estimate = await prisma.estimate.update({
      where: { id },
      data: { status: "REJECTED" },
    });
    return res.json({ estimate });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to reject estimate" });
  }
}

module.exports = { createEstimate, getEstimateById, approveEstimate, rejectEstimate };