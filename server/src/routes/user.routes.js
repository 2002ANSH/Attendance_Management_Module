const express = require("express");
const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");
const {
  listUsers,
  createUser,
  toggleUserStatus,
  updateUserRole,
} = require("../controllers/user.controller");

const router = express.Router();

router.get("/", verifyToken, authorizeRoles("ADMIN", "HR"), listUsers);
router.post("/", verifyToken, authorizeRoles("ADMIN", "HR"), createUser);
router.put("/:id/toggle", verifyToken, authorizeRoles("ADMIN"), toggleUserStatus);
router.put("/:id/role", verifyToken, authorizeRoles("ADMIN"), updateUserRole);

module.exports = router;
