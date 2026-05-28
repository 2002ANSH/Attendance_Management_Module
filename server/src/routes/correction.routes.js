const express = require("express");

const {
  verifyToken,
   authorizeRoles,
} = require("../middleware/auth.middleware");

const {
  raiseCorrectionRequest,getAllCorrectionRequests,
approveCorrectionRequest,
rejectCorrectionRequest,
} = require("../controllers/correction.controller");

const router = express.Router();

router.post(
  "/",
  verifyToken,
  raiseCorrectionRequest
);

router.get(
  "/",
  verifyToken,
  authorizeRoles("HR", "ADMIN", "EMPLOYEE"),
  getAllCorrectionRequests
);

router.put(
  "/:id/approve",
  verifyToken,
  authorizeRoles("HR", "ADMIN"),
  approveCorrectionRequest
);

router.put(
  "/:id/reject",
  verifyToken,
  authorizeRoles("HR", "ADMIN"),
  rejectCorrectionRequest
);

module.exports = router;