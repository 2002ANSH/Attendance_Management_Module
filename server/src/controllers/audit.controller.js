const prisma = require("../config/prisma");

const getAuditLogs = async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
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
        createdAt: "desc",
      },
    });

    res.status(200).json({ count: logs.length, logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getAuditLogs,
};
