import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = 'admin@example.com';
  const username = 'admin';
  const password = 'admin123456'; // Change this!

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    console.log('User already exists. Updating to ADMIN role...');
    await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
    });
    console.log('✅ User promoted to ADMIN');
    return;
  }

  // Create new admin user
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: {
      email,
      username,
      password: hashedPassword,
      role: 'ADMIN',
      emailVerifiedAt: new Date(), // Mark as verified
    },
  });

  console.log('✅ Admin user created successfully!');
  console.log('Email:', email);
  console.log('Username:', username);
  console.log('Password:', password);
  console.log('\n⚠️  Please change the password after first login!');
}

createAdmin()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
