const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("Starting seed process...");

  // 1. Clean existing records in correct order of dependency
  console.log("Cleaning database...");
  await prisma.auditLog.deleteMany();
  await prisma.correctionRequest.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.attendanceRule.deleteMany();
  await prisma.user.deleteMany();

  // 2. Seed Default Attendance Rules
  console.log("Seeding default attendance rules...");
  await prisma.attendanceRule.create({
    data: {
      ruleName: "Standard Office Shift",
      officeTime: "09:00",
      gracePeriod: 15,
    },
  });

  // 3. Seed Users
  console.log("Seeding users...");
  const adminPassword = await bcrypt.hash("admin123", 10);
  const hrPassword = await bcrypt.hash("hr123", 10);
  const employeePassword = await bcrypt.hash("employee123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "System Admin",
      email: "admin@example.com",
      password: adminPassword,
      role: "ADMIN",
      isActive: true,
    },
  });

  const hr = await prisma.user.create({
    data: {
      name: "HR Manager",
      email: "hr@example.com",
      password: hrPassword,
      role: "HR",
      isActive: true,
    },
  });

  const employee = await prisma.user.create({
    data: {
      name: "John Employee",
      email: "employee@example.com",
      password: employeePassword,
      role: "EMPLOYEE",
      isActive: true,
    },
  });

  console.log("Database seeded successfully!");
  console.log("Seeded Users:");
  console.log(`- ADMIN: email: ${admin.email}, password: admin123`);
  console.log(`- HR: email: ${hr.email}, password: hr123`);
  console.log(`- EMPLOYEE: email: ${employee.email}, password: employee123`);
}

main()
  .catch((e) => {
    console.error("Seeding failed: ", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
