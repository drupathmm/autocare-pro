const express = require("express");
const { createProduct, getProducts, getProductStock } = require("../controllers/productController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createProduct);
router.get("/", getProducts);
router.get("/:id/stock", getProductStock);

module.exports = router;