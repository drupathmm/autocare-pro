const express = require("express");
const { stockIn, stockOut, getLowStock } = require("../controllers/inventoryController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/stock-in", stockIn);
router.post("/stock-out", stockOut);
router.get("/low-stock", getLowStock);

module.exports = router;