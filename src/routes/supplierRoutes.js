const express = require("express");
const { createSupplier, getSuppliers, updateSupplier, deleteSupplier } = require("../controllers/supplierController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createSupplier);
router.get("/", getSuppliers);
router.put("/:id", updateSupplier);
router.delete("/:id", deleteSupplier);

module.exports = router;