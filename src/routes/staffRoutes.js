const express = require("express");
const { createStaff, getStaff, updateStaff, deleteStaff } = require("../controllers/staffController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);

router.post("/", authorize("OWNER", "ADMIN"), createStaff);
router.get("/", getStaff);
router.put("/:id", authorize("OWNER", "ADMIN"), updateStaff);
router.delete("/:id", authorize("OWNER"), deleteStaff);

module.exports = router;