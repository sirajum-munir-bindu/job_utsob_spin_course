const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || 'admin@coursewheel.com';
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'AdminSecurePassword2026!';
  const adminName = process.env.INITIAL_ADMIN_NAME || 'Super Administrator';

  console.log(`Checking existing admin user for: ${adminEmail}`);

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(adminPassword, salt);

  if (existingAdmin) {
    console.log(`Admin user already exists. Updating credentials...`);
    await prisma.adminUser.update({
      where: { email: adminEmail },
      data: {
        passwordHash,
        name: adminName,
      },
    });
    console.log(`Admin user credentials updated successfully.`);
  } else {
    console.log(`Creating default admin user...`);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: adminName,
      },
    });
    console.log(`Admin user created successfully.`);
  }

  console.log('---------------------------------------------');
  console.log('ADMIN ACCESS CREDENTIALS:');
  console.log(`Email:    ${adminEmail}`);
  console.log(`Password: ${adminPassword}`);
  console.log('---------------------------------------------');
}

main()
  .catch((e) => {
    console.error('Error in seeding script:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
