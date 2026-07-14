const express = require("express");
const {
  createPurchaseOrder,
  getPurchaseOrders,
  markOrdered,
  receivePurchaseOrder,
} = require("../controllers/purchaseOrderController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createPurchaseOrder);
router.get("/", getPurchaseOrders);
router.put("/:id/mark-ordered", markOrdered);
router.put("/:id/receive", receivePurchaseOrder);

module.exports = router;