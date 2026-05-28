const prisma = require("../config/prisma");
const bcrypt = require("bcrypt");

// Get users based on role scope
const listUsers = async (req, res) => {
  try {
    const requesterRole = req.user.role;
    let users;

    if (requesterRole === "ADMIN") {
      // Admin can see everyone
      users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
        orderBy: {
          id: "asc",
        },
      });
    } else if (requesterRole === "HR") {
      // HR can see HR and Employees, but not ADMINs
      users = await prisma.user.findMany({
        where: {
          role: {
            in: ["HR", "EMPLOYEE"],
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
        orderBy: {
          id: "asc",
        },
      });
    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ count: users.length, users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new user with role checks and audit log
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const requesterRole = req.user.role;
    const requesterId = req.user.id;

    // Role assignment rules:
    // HR can only create EMPLOYEEs.
    // ADMIN can create HR and EMPLOYEE.
    if (requesterRole === "HR" && role !== "EMPLOYEE") {
      return res.status(403).json({
        message: "HR is only authorized to create Employee accounts.",
      });
    }

    if (role === "ADMIN") {
      return res.status(403).json({
        message: "Creating admin accounts via this API is not permitted.",
      });
    }

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        isActive: true,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        action: "CREATE_USER",
        userId: requesterId,
        details: `Created user ${email} with role ${role}`,
      },
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Toggle active status (ADMIN only)
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.id === requesterId) {
      return res.status(400).json({ message: "You cannot toggle your own active status" });
    }

    if (user.role === "ADMIN") {
      return res.status(403).json({ message: "Cannot disable another admin user" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        isActive: !user.isActive,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        action: "TOGGLE_USER_STATUS",
        userId: requesterId,
        details: `Toggled user ${user.email} isActive status to ${updatedUser.isActive}`,
      },
    });

    res.status(200).json({
      message: `User status changed to ${updatedUser.isActive ? "Active" : "Inactive"}`,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        isActive: updatedUser.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update user role (ADMIN only)
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    if (!role || !["ADMIN", "HR", "EMPLOYEE"].includes(role)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.id === requesterId) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { role },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        action: "UPDATE_USER_ROLE",
        userId: requesterId,
        details: `Updated role of user ${user.email} from ${user.role} to ${role}`,
      },
    });

    res.status(200).json({
      message: `User role updated to ${role}`,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listUsers,
  createUser,
  toggleUserStatus,
  updateUserRole,
};
