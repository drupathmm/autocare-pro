const express = require("express");
const {
  createEstimate,
  getEstimateById,
  approveEstimate,
  rejectEstimate,
} = require("../controllers/estimateController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createEstimate);
router.get("/:id", getEstimateById);
router.put("/:id/approve", approveEstimate);
router.put("/:id/reject", rejectEstimate);

module.exports = router;