const express = require("express");
const { registerGarage, login, me } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register-garage", registerGarage);
router.post("/login", login);
router.get("/me", authenticate, me);

module.exports = router;