const express = require("express");
const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");
const {
  getAuditLogs,
} = require("../controllers/audit.controller");

const router = express.Router();

router.get("/", verifyToken, authorizeRoles("ADMIN"), getAuditLogs);

module.exports = router;
