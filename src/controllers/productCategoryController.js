const prisma = require("../config/prisma");

// POST /api/product-categories
async function createCategory(req, res) {
  try {
    const { garageId } = req.user;
    const { name } = req.body;

    if (!name) return res.status(400).json({ error: "name is required" });

    const category = await prisma.productCategory.create({ data: { garageId, name } });
    return res.status(201).json({ category });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create category" });
  }
}

// GET /api/product-categories
async function getCategories(req, res) {
  try {
    const { garageId } = req.user;
    const categories = await prisma.productCategory.findMany({ where: { garageId } });
    return res.json({ categories });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch categories" });
  }
}

module.exports = { createCategory, getCategories };