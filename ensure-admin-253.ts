/**
 * Feature #253: Ensure admin user exists for testing
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

const SALT_ROUNDS = 10;

async function ensureAdminUser() {
  const adminEmail = 'admin-253@example.com';

  // Check if admin exists
  const existingAdmin = await db
    .select()
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (existingAdmin.length > 0) {
    console.log('✅ Admin user already exists:', adminEmail);
    return existingAdmin[0];
  }

  // Create admin user
  const hashedPassword = await hash('Admin123!', SALT_ROUNDS);

  const [admin] = await db
    .insert(users)
    .values({
      email: adminEmail,
      name: 'Admin User 253',
      passwordHash: hashedPassword,
      role: 'admin',
    })
    .returning();

  console.log('✅ Created admin user:', adminEmail);
  return admin;
}

ensureAdminUser()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
