const prisma = require("../config/prisma");

const clockIn = async (req, res) => {
  try {
    const userId = req.user.id;

    // const today = new Date();

    // today.setHours(0, 0, 0, 0);

    const today = new Date().toISOString().split("T")[0];

    const existingAttendance =
      await prisma.attendanceRecord.findFirst({
        where: {
          userId,
          date: today,
        },
      });

    if (existingAttendance) {
      return res.status(400).json({
        message:
          "You have already clocked in today",
      });
    }

    const attendance =
      await prisma.attendanceRecord.create({
        data: {
          userId,
          date: today,
          clockIn: new Date(),
        },
      });

    res.status(201).json({
      message: "Clock-in successful",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};

const clockOut = async (req, res) => {
  try {
    const userId = req.user.id;

    const today =
      new Date().toISOString().split("T")[0];

    const attendance =
      await prisma.attendanceRecord.findFirst({
        where: {
          userId,
          date: today,
        },
      });

    if (!attendance) {
      return res.status(400).json({
        message:
          "Please clock-in first",
      });
    }

    if (attendance.clockOut) {
      return res.status(400).json({
        message:
          "You have already clocked out",
      });
    }

    const updatedAttendance =
      await prisma.attendanceRecord.update({
        where: {
          id: attendance.id,
        },
        data: {
          clockOut: new Date(),
        },
      });

    res.status(200).json({
      message: "Clock-out successful",
      attendance: updatedAttendance,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};


const getTodayStatus = async (req, res) => {
  try {
    const userId = req.user.id;

    const today =
      new Date().toISOString().split("T")[0];

    const attendance =
      await prisma.attendanceRecord.findFirst({
        where: {
          userId,
          date: today,
        },
      });

    if (!attendance) {
      return res.status(404).json({
        message:
          "No attendance found for today",
      });
    }

    let workingHours = null;

    if (
      attendance.clockIn &&
      attendance.clockOut
    ) {
      const diffMs =
        new Date(attendance.clockOut) -
        new Date(attendance.clockIn);

      workingHours = (
        diffMs /
        (1000 * 60 * 60)
      ).toFixed(2);
    }

    res.status(200).json({
      attendance,
      workingHours,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};

const getAttendanceHistory = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    const history =
      await prisma.attendanceRecord.findMany({
        where: {
          userId,
        },
        orderBy: {
          date: "desc",
        },
      });

    res.status(200).json({
      count: history.length,
      history,
    }); 
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};

const getAllAttendanceRecords = async (req, res) => {
  try {
    const records = await prisma.attendanceRecord.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    });

    res.status(200).json({
      count: records.length,
      records,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUserAttendanceHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const history = await prisma.attendanceRecord.findMany({
      where: {
        userId: Number(userId),
      },
      orderBy: {
        date: "desc",
      },
    });

    res.status(200).json({
      count: history.length,
      history,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  clockIn,
  clockOut,
  getTodayStatus,
  getAttendanceHistory,
  getAllAttendanceRecords,
  getUserAttendanceHistory,
};

