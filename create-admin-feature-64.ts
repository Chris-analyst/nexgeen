import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestAdmin() {
  const email = 'admin64@test.com';
  const password = 'Admin123!';
  const name = 'Test Admin 64';

  console.log('Checking for existing admin...');
  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    console.log('Admin already exists, deleting...');
    await db.delete(users).where(eq(users.email, email));
  }

  console.log('Creating test admin user...');
  const hashedPassword = await bcrypt.hash(password, 10);

  await db.insert(users).values({
    email,
    passwordHash: hashedPassword,
    name,
    role: 'admin',
    emailVerified: true,
  });

  console.log('✅ Test admin created successfully!');
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);
}

createTestAdmin().catch(console.error);
