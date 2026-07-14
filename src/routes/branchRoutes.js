const express = require("express");
const {
  createBranch,
  getBranches,
  getBranchById,
  updateBranch,
  deleteBranch,
} = require("../controllers/branchController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate); // all branch routes require login

router.post("/", authorize("OWNER", "ADMIN"), createBranch);
router.get("/", getBranches);
router.get("/:id", getBranchById);
router.put("/:id", authorize("OWNER", "ADMIN"), updateBranch);
router.delete("/:id", authorize("OWNER"), deleteBranch);

module.exports = router;