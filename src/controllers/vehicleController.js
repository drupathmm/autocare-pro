const prisma = require("../config/prisma");

// POST /api/vehicles
async function createVehicle(req, res) {
  try {
    const { customerId, branchId, make, model, year, regNumber, vin, color } = req.body;

    if (!customerId || !make || !model || !regNumber) {
      return res.status(400).json({ error: "customerId, make, model, regNumber are required" });
    }

    const existing = await prisma.vehicle.findUnique({ where: { regNumber } });
    if (existing) {
      return res.status(409).json({ error: "Vehicle with this registration number already exists" });
    }

    const vehicle = await prisma.vehicle.create({
      data: { customerId, branchId: branchId || null, make, model, year, regNumber, vin, color },
    });

    return res.status(201).json({ vehicle });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create vehicle" });
  }
}

// GET /api/vehicles
async function getVehicles(req, res) {
  try {
    const { customerId } = req.query;
    const where = customerId ? { customerId } : {};
    const vehicles = await prisma.vehicle.findMany({ where, include: { customer: true } });
    return res.json({ vehicles });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch vehicles" });
  }
}

// GET /api/vehicles/:id
async function getVehicleById(req, res) {
  try {
    const { id } = req.params;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: { customer: true },
    });
    if (!vehicle) {
      return res.status(404).json({ error: "Vehicle not found" });
    }
    return res.json({ vehicle });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch vehicle" });
  }
}

// PUT /api/vehicles/:id
async function updateVehicle(req, res) {
  try {
    const { id } = req.params;
    const { make, model, year, color, branchId } = req.body;

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: { make, model, year, color, branchId },
    });

    return res.json({ vehicle });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update vehicle" });
  }
}

// DELETE /api/vehicles/:id
async function deleteVehicle(req, res) {
  try {
    const { id } = req.params;
    await prisma.vehicle.delete({ where: { id } });
    return res.json({ message: "Vehicle deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete vehicle" });
  }
}

module.exports = { createVehicle, getVehicles, getVehicleById, updateVehicle, deleteVehicle };