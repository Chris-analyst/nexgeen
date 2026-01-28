import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import * as bcrypt from 'bcryptjs';

async function createTestAdmin() {
  const email = 'admin403@test.com';
  const password = 'admin123';

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // Create admin user
  const [admin] = await db.insert(users).values({
    email,
    passwordHash,
    role: 'admin',
    name: 'Test Admin 403',
    emailVerified: true,
  }).returning();

  console.log('Admin user created:');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', admin.id);
}

createTestAdmin().catch(console.error);
