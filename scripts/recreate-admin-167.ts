import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function recreateAdmin() {
  const email = 'test-feature-167-admin@example.com';
  const password = 'Test123456!';

  // Delete existing user if exists
  await db.delete(users).where(eq(users.email, email));

  // Create new admin
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: crypto.randomUUID(),
    name: 'Test Feature 167 Admin',
    email,
    passwordHash,
    role: 'admin' as const,
    avatarUrl: null,
    emailVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  await db.insert(users).values(newUser);
  console.log('✅ Admin user recreated:', email);
  console.log('   Password:', password);
  console.log('   ID:', newUser.id);
}

recreateAdmin();
