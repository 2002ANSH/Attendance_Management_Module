const express = require("express");
const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");
const {
  getRules,
  updateRule,
} = require("../controllers/rule.controller");

const router = express.Router();

router.get("/", verifyToken, getRules);
router.post("/", verifyToken, authorizeRoles("ADMIN"), updateRule);

module.exports = router;
