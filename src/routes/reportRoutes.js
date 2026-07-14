const express = require("express");
const { getRevenueReport, getJobCardsSummary } = require("../controllers/reportController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.get("/revenue", getRevenueReport);
router.get("/job-cards-summary", getJobCardsSummary);

module.exports = router;