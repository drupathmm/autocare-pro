const express = require("express");
const {
  createJobCard,
  getJobCards,
  getJobCardById,
  updateJobCard,
} = require("../controllers/jobCardController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);

router.post("/", createJobCard);
router.get("/", getJobCards);
router.get("/:id", getJobCardById);
router.put("/:id", updateJobCard);

module.exports = router;