const express = require("express");
const { createNotification, getNotifications } = require("../controllers/notificationController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticate);

router.post("/", createNotification);
router.get("/", getNotifications);

module.exports = router;