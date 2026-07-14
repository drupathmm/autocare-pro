const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");

// POST /api/staff
async function createStaff(req, res) {
  try {
    const { garageId } = req.user;
    const { name, email, password, role, branchId } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "name, email, password, role are required" });
    }

    const existing = await prisma.staff.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const staff = await prisma.staff.create({
      data: { garageId, name, email, password: hashedPassword, role, branchId: branchId || null },
      select: { id: true, name: true, email: true, role: true, branchId: true, isActive: true, createdAt: true },
    });

    return res.status(201).json({ staff });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create staff" });
  }
}

// GET /api/staff
async function getStaff(req, res) {
  try {
    const { garageId } = req.user;
    const staff = await prisma.staff.findMany({
      where: { garageId },
      select: { id: true, name: true, email: true, role: true, branchId: true, isActive: true, createdAt: true },
    });
    return res.json({ staff });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch staff" });
  }
}

// PUT /api/staff/:id
async function updateStaff(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;
    const { name, role, branchId, isActive } = req.body;

    const existing = await prisma.staff.findFirst({ where: { id, garageId } });
    if (!existing) {
      return res.status(404).json({ error: "Staff not found" });
    }

    const staff = await prisma.staff.update({
      where: { id },
      data: { name, role, branchId, isActive },
      select: { id: true, name: true, email: true, role: true, branchId: true, isActive: true },
    });

    return res.json({ staff });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update staff" });
  }
}

// DELETE /api/staff/:id
async function deleteStaff(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;

    const existing = await prisma.staff.findFirst({ where: { id, garageId } });
    if (!existing) {
      return res.status(404).json({ error: "Staff not found" });
    }

    await prisma.staff.delete({ where: { id } });
    return res.json({ message: "Staff removed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete staff" });
  }
}

module.exports = { createStaff, getStaff, updateStaff, deleteStaff };