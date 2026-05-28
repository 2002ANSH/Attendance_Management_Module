const express = require("express");

const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");

const {
  clockIn,
  clockOut,
  getTodayStatus,
  getAttendanceHistory,
  getAllAttendanceRecords,
  getUserAttendanceHistory,
} = require("../controllers/attendance.controller");

const router = express.Router();

router.post(
  "/clock-in",
  verifyToken,
  clockIn
);

router.post(
  "/clock-out",
  verifyToken,
  clockOut
);

router.get(
  "/today",
  verifyToken,
  getTodayStatus
);

router.get(
  "/history",
  verifyToken,
  getAttendanceHistory
);

router.get(
  "/all",
  verifyToken,
  authorizeRoles("HR", "ADMIN"),
  getAllAttendanceRecords
);

router.get(
  "/history/:userId",
  verifyToken,
  authorizeRoles("HR", "ADMIN"),
  getUserAttendanceHistory
);

module.exports = router;