const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  await prisma.role.createMany({
    data: [
      { name: "ADMIN" },
      { name: "HR" },
      { name: "EMPLOYEE" },
    ],
  });

  console.log("Roles seeded");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });