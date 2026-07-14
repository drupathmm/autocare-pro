const prisma = require("../config/prisma");

// POST /api/job-cards
async function createJobCard(req, res) {
  try {
    const { branchId, appointmentId, vehicleId, assignedToId, complaint } = req.body;

    if (!branchId || !vehicleId) {
      return res.status(400).json({ error: "branchId and vehicleId are required" });
    }

    const jobCard = await prisma.jobCard.create({
      data: {
        branchId,
        appointmentId: appointmentId || null,
        vehicleId,
        assignedToId: assignedToId || null,
        complaint,
        status: "OPEN",
      },
    });

    // if linked to an appointment, mark it as vehicle received
    if (appointmentId) {
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: "VEHICLE_RECEIVED" },
      });
    }

    return res.status(201).json({ jobCard });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create job card" });
  }
}

// GET /api/job-cards
async function getJobCards(req, res) {
  try {
    const { branchId, status } = req.query;
    const where = {};
    if (branchId) where.branchId = branchId;
    if (status) where.status = status;

    const jobCards = await prisma.jobCard.findMany({
      where,
      include: { vehicle: true, assignedTo: true },
      orderBy: { createdAt: "desc" },
    });

    return res.json({ jobCards });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch job cards" });
  }
}

// GET /api/job-cards/:id
async function getJobCardById(req, res) {
  try {
    const { id } = req.params;
    const jobCard = await prisma.jobCard.findUnique({
      where: { id },
      include: { vehicle: { include: { customer: true } }, assignedTo: true, estimate: true, invoice: true },
    });
    if (!jobCard) {
      return res.status(404).json({ error: "Job card not found" });
    }
    return res.json({ jobCard });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch job card" });
  }
}

// PUT /api/job-cards/:id
async function updateJobCard(req, res) {
  try {
    const { id } = req.params;
    const { assignedToId, status, diagnosis, complaint } = req.body;

    const jobCard = await prisma.jobCard.update({
      where: { id },
      data: { assignedToId, status, diagnosis, complaint },
    });

    return res.json({ jobCard });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update job card" });
  }
}

module.exports = { createJobCard, getJobCards, getJobCardById, updateJobCard };