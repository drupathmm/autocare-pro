const prisma = require("../config/prisma");

// POST /api/suppliers
async function createSupplier(req, res) {
  try {
    const { garageId } = req.user;
    const { name, email, phone, address } = req.body;

    if (!name) return res.status(400).json({ error: "name is required" });

    const supplier = await prisma.supplier.create({
      data: { garageId, name, email, phone, address },
    });

    return res.status(201).json({ supplier });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create supplier" });
  }
}

// GET /api/suppliers
async function getSuppliers(req, res) {
  try {
    const { garageId } = req.user;
    const suppliers = await prisma.supplier.findMany({ where: { garageId } });
    return res.json({ suppliers });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch suppliers" });
  }
}

// PUT /api/suppliers/:id
async function updateSupplier(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;
    const { name, email, phone, address } = req.body;

    const existing = await prisma.supplier.findFirst({ where: { id, garageId } });
    if (!existing) return res.status(404).json({ error: "Supplier not found" });

    const supplier = await prisma.supplier.update({
      where: { id },
      data: { name, email, phone, address },
    });

    return res.json({ supplier });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update supplier" });
  }
}

// DELETE /api/suppliers/:id
async function deleteSupplier(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;

    const existing = await prisma.supplier.findFirst({ where: { id, garageId } });
    if (!existing) return res.status(404).json({ error: "Supplier not found" });

    await prisma.supplier.delete({ where: { id } });
    return res.json({ message: "Supplier deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete supplier" });
  }
}

module.exports = { createSupplier, getSuppliers, updateSupplier, deleteSupplier };