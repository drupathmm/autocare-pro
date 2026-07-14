const prisma = require("../config/prisma");

// POST /api/branches
async function createBranch(req, res) {
  try {
    const { name, address, phone, isMain } = req.body;
    const { garageId } = req.user;

    if (!name) {
      return res.status(400).json({ error: "Branch name is required" });
    }

    const branch = await prisma.branch.create({
      data: { garageId, name, address, phone, isMain: !!isMain },
    });

    return res.status(201).json({ branch });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create branch" });
  }
}

// GET /api/branches
async function getBranches(req, res) {
  try {
    const { garageId } = req.user;
    const branches = await prisma.branch.findMany({ where: { garageId } });
    return res.json({ branches });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch branches" });
  }
}

// GET /api/branches/:id
async function getBranchById(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;

    const branch = await prisma.branch.findFirst({ where: { id, garageId } });
    if (!branch) {
      return res.status(404).json({ error: "Branch not found" });
    }

    return res.json({ branch });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch branch" });
  }
}

// PUT /api/branches/:id
async function updateBranch(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;
    const { name, address, phone, isMain } = req.body;

    const existing = await prisma.branch.findFirst({ where: { id, garageId } });
    if (!existing) {
      return res.status(404).json({ error: "Branch not found" });
    }

    const branch = await prisma.branch.update({
      where: { id },
      data: { name, address, phone, isMain },
    });

    return res.json({ branch });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update branch" });
  }
}

// DELETE /api/branches/:id
async function deleteBranch(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;

    const existing = await prisma.branch.findFirst({ where: { id, garageId } });
    if (!existing) {
      return res.status(404).json({ error: "Branch not found" });
    }

    await prisma.branch.delete({ where: { id } });
    return res.json({ message: "Branch deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete branch" });
  }
}

module.exports = { createBranch, getBranches, getBranchById, updateBranch, deleteBranch };