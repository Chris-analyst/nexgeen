import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'feature394-admin@test.com';
  const password = 'test123456';

  // Check if user already exists
  const existingUsers = await db.select().from(users).where((users: any) => users.email === email);
  if (existingUsers.length > 0) {
    console.log('Admin user already exists:', email);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await db.insert(users).values({
    email,
    passwordHash,
    name: 'Feature 394 Test Admin',
    role: 'admin',
    emailVerified: true
  });

  console.log('Created test admin user:');
  console.log('Email:', email);
  console.log('Password:', password);
  process.exit(0);
}

createTestAdmin().catch(console.error);
