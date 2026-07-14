const express = require("express");
const { createCategory, getCategories } = require("../controllers/productCategoryController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createCategory);
router.get("/", getCategories);

module.exports = router;