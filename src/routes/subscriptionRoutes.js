const express = require("express");
const { createSubscription, getSubscriptions } = require("../controllers/subscriptionController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", authorize("OWNER"), createSubscription);
router.get("/", getSubscriptions);

module.exports = router;