import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function ensureAdmin() {
  console.log('Ensuring admin user exists...');

  const existingAdmins = await db.select().from(users).where(
    and(
      eq(users.email, 'admin@nexgeen.com'),
      isNull(users.deletedAt)
    )
  );

  if (existingAdmins.length > 0) {
    console.log('Admin user already exists');
    process.exit(0);
  }

  console.log('Creating admin user...');
  const passwordHash = await bcrypt.hash('admin123', 10);
  const [admin] = await db.insert(users).values({
    email: 'admin@nexgeen.com',
    name: 'Admin User',
    passwordHash,
    role: 'admin',
  }).returning();

  console.log('Created admin:', admin.id);
  process.exit(0);
}

ensureAdmin().catch(console.error);
