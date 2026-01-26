/**
 * Ensure admin user exists for testing Feature #251
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function ensureAdmin() {
  const email = 'admin-251@example.com';

  // Check if admin exists
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    console.log('Admin user already exists:', email);
    return existing;
  }

  // Create admin user
  const passwordHash = await hash('Admin123!', 10);
  const [admin] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: 'Test Admin 251',
      role: 'admin',
      emailVerified: true,
    })
    .returning();

  console.log('Admin user created:', email);
  return admin;
}

import { eq } from 'drizzle-orm';
ensureAdmin()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
