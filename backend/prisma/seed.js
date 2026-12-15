import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const name = (process.env.ADMIN_NAME || 'StudyMate Admin').trim();
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';

if (!email || !password) {
  console.log(
    'Seed skipped: set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env to create the demo admin.',
  );
  await prisma.$disconnect();
  process.exit(0);
}

if (password.length < 8) {
  console.error('ADMIN_PASSWORD must be at least 8 characters.');
  await prisma.$disconnect();
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 10);

const admin = await prisma.user.upsert({
  where: { email },
  update: { name, passwordHash, role: 'ADMIN' },
  create: { name, email, passwordHash, role: 'ADMIN' },
});

console.log(`Admin account ready: ${admin.email} (id ${admin.id})`);
await prisma.$disconnect();
