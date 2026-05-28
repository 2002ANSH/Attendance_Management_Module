const prisma = require("../config/prisma");

const getRules = async (req, res) => {
  try {
    let rules = await prisma.attendanceRule.findMany();
    
    // If no rules exist, create a default one
    if (rules.length === 0) {
      const defaultRule = await prisma.attendanceRule.create({
        data: {
          ruleName: "Standard Office Shift",
          officeTime: "09:00",
          gracePeriod: 15,
        },
      });
      rules = [defaultRule];
    }
    
    res.status(200).json(rules[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateRule = async (req, res) => {
  try {
    const { officeTime, gracePeriod } = req.body;
    const requesterId = req.user.id;

    if (!officeTime || gracePeriod === undefined) {
      return res.status(400).json({ message: "Office time and grace period are required" });
    }

    // Time validation (regex check for HH:MM format)
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(officeTime)) {
      return res.status(400).json({ message: "Office time must be in HH:MM 24-hour format" });
    }

    if (isNaN(gracePeriod) || Number(gracePeriod) < 0) {
      return res.status(400).json({ message: "Grace period must be a non-negative integer" });
    }

    // Upsert Standard Office Shift rule
    const rule = await prisma.attendanceRule.upsert({
      where: { ruleName: "Standard Office Shift" },
      update: {
        officeTime,
        gracePeriod: Number(gracePeriod),
      },
      create: {
        ruleName: "Standard Office Shift",
        officeTime,
        gracePeriod: Number(gracePeriod),
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        action: "UPDATE_RULES",
        userId: requesterId,
        details: `Updated rules: Office Time: ${officeTime}, Grace Period: ${gracePeriod} minutes`,
      },
    });

    res.status(200).json({
      message: "Attendance rules updated successfully",
      rule,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getRules,
  updateRule,
};
