const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");

// POST /api/customers
async function createCustomer(req, res) {
  try {
    const { garageId } = req.user;
    const { name, email, phone, address, password } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: "name and phone are required" });
    }

    const existing = await prisma.customer.findUnique({ where: { phone } });
    if (existing) {
      return res.status(409).json({ error: "Customer with this phone already exists" });
    }

    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

    const customer = await prisma.customer.create({
      data: { garageId, name, email, phone, address, password: hashedPassword },
      select: { id: true, name: true, email: true, phone: true, address: true, createdAt: true },
    });

    return res.status(201).json({ customer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create customer" });
  }
}

// GET /api/customers
async function getCustomers(req, res) {
  try {
    const { garageId } = req.user;
    const customers = await prisma.customer.findMany({
      where: { garageId },
      select: { id: true, name: true, email: true, phone: true, address: true, createdAt: true },
    });
    return res.json({ customers });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch customers" });
  }
}

// GET /api/customers/:id
async function getCustomerById(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;

    const customer = await prisma.customer.findFirst({
      where: { id, garageId },
      include: { vehicles: true },
    });
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    return res.json({ customer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch customer" });
  }
}

// PUT /api/customers/:id
async function updateCustomer(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;
    const { name, email, address } = req.body;

    const existing = await prisma.customer.findFirst({ where: { id, garageId } });
    if (!existing) {
      return res.status(404).json({ error: "Customer not found" });
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: { name, email, address },
    });

    return res.json({ customer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update customer" });
  }
}

// DELETE /api/customers/:id
async function deleteCustomer(req, res) {
  try {
    const { garageId } = req.user;
    const { id } = req.params;

    const existing = await prisma.customer.findFirst({ where: { id, garageId } });
    if (!existing) {
      return res.status(404).json({ error: "Customer not found" });
    }

    await prisma.customer.delete({ where: { id } });
    return res.json({ message: "Customer deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete customer" });
  }
}

module.exports = { createCustomer, getCustomers, getCustomerById, updateCustomer, deleteCustomer };