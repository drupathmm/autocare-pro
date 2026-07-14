const prisma = require("../config/prisma");

// POST /api/appointments
async function createAppointment(req, res) {
  try {
    const { branchId, customerId, vehicleId, scheduledAt, notes } = req.body;

    if (!branchId || !customerId || !vehicleId || !scheduledAt) {
      return res.status(400).json({ error: "branchId, customerId, vehicleId, scheduledAt are required" });
    }

    const appointment = await prisma.appointment.create({
      data: {
        branchId,
        customerId,
        vehicleId,
        scheduledAt: new Date(scheduledAt),
        notes,
        status: "REQUESTED",
      },
    });

    return res.status(201).json({ appointment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create appointment" });
  }
}

// GET /api/appointments
async function getAppointments(req, res) {
  try {
    const { branchId, status } = req.query;
    const where = {};
    if (branchId) where.branchId = branchId;
    if (status) where.status = status;

    const appointments = await prisma.appointment.findMany({
      where,
      include: { customer: true, vehicle: true },
      orderBy: { scheduledAt: "asc" },
    });

    return res.json({ appointments });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch appointments" });
  }
}

// GET /api/appointments/:id
async function getAppointmentById(req, res) {
  try {
    const { id } = req.params;
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { customer: true, vehicle: true, jobCard: true },
    });
    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }
    return res.json({ appointment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch appointment" });
  }
}

// PUT /api/appointments/:id/status
async function updateAppointmentStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["REQUESTED", "CONFIRMED", "VEHICLE_RECEIVED", "CANCELLED", "COMPLETED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    return res.json({ appointment });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update appointment status" });
  }
}

module.exports = { createAppointment, getAppointments, getAppointmentById, updateAppointmentStatus };