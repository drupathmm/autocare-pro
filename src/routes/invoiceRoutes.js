const express = require("express");
const { createInvoice, getInvoiceById, recordPayment } = require("../controllers/invoiceController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createInvoice);
router.get("/:id", getInvoiceById);
router.post("/:id/payments", recordPayment);

module.exports = router;