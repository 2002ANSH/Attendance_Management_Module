const prisma = require("../config/prisma");

const raiseCorrectionRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { attendanceId, requestType, correctedTime, reason } = req.body;

    if (!requestType || !correctedTime || !reason) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const targetDate = new Date(correctedTime);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    // Define start and end of target day to check for duplicate pending requests on the same date
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingRequest = await prisma.correctionRequest.findFirst({
      where: {
        userId,
        status: "PENDING",
        correctedTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "A pending correction request already exists for this date.",
      });
    }

    const request = await prisma.correctionRequest.create({
      data: {
        userId,
        attendanceId: attendanceId ? Number(attendanceId) : null,
        requestType,
        correctedTime: targetDate,
        reason,
        status: "PENDING",
      },
    });

    res.status(201).json({
      message: "Correction request submitted successfully",
      request,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllCorrectionRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    let requests;

    if (role === "EMPLOYEE") {
      // Employee only sees their own requests
      requests = await prisma.correctionRequest.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });
    } else {
      // HR/Admin see all requests
      requests = await prisma.correctionRequest.findMany({
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    }

    res.status(200).json({
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const approveCorrectionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { hrRemarks } = req.body;
    const requesterId = req.user.id;

    const request = await prisma.correctionRequest.findUnique({
      where: { id: Number(id) },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({ message: "This request has already been processed" });
    }

    // Update Request status to Approved
    await prisma.correctionRequest.update({
      where: { id: Number(id) },
      data: {
        status: "APPROVED",
        hrRemarks,
      },
    });

    const targetDateStr = new Date(request.correctedTime).toISOString().split("T")[0];

    // Apply the correction to the AttendanceRecord
    if (request.requestType === "WRONG_IN_TIME" || request.requestType === "MISSED_IN_TIME") {
      await prisma.attendanceRecord.upsert({
        where: {
          userId_date: {
            userId: request.userId,
            date: targetDateStr,
          },
        },
        update: {
          clockIn: request.correctedTime,
        },
        create: {
          userId: request.userId,
          date: targetDateStr,
          clockIn: request.correctedTime,
        },
      });
    } else if (request.requestType === "WRONG_OUT_TIME" || request.requestType === "MISSED_OUT_TIME") {
      await prisma.attendanceRecord.upsert({
        where: {
          userId_date: {
            userId: request.userId,
            date: targetDateStr,
          },
        },
        update: {
          clockOut: request.correctedTime,
        },
        create: {
          userId: request.userId,
          date: targetDateStr,
          clockOut: request.correctedTime,
        },
      });
    }

    // Log the approval in Audit Logs
    await prisma.auditLog.create({
      data: {
        action: "APPROVE_CORRECTION",
        userId: requesterId,
        details: `Approved correction request ID ${id} for user ID ${request.userId} (${request.requestType})`,
      },
    });

    res.status(200).json({
      message: "Correction request approved and attendance updated.",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const rejectCorrectionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { hrRemarks } = req.body;
    const requesterId = req.user.id;

    if (!hrRemarks) {
      return res.status(400).json({ message: "Remarks are required for rejecting a correction request" });
    }

    const request = await prisma.correctionRequest.findUnique({
      where: { id: Number(id) },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({ message: "This request has already been processed" });
    }

    await prisma.correctionRequest.update({
      where: { id: Number(id) },
      data: {
        status: "REJECTED",
        hrRemarks,
      },
    });

    // Log the rejection in Audit Logs
    await prisma.auditLog.create({
      data: {
        action: "REJECT_CORRECTION",
        userId: requesterId,
        details: `Rejected correction request ID ${id} for user ID ${request.userId}. Remarks: ${hrRemarks}`,
      },
    });

    res.status(200).json({
      message: "Correction request rejected successfully",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  raiseCorrectionRequest,
  getAllCorrectionRequests,
  approveCorrectionRequest,
  rejectCorrectionRequest,
};