/**
 * Feature #253: Clean up admin user
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupAdminUser() {
  const adminEmail = 'admin-253@example.com';

  // Check if admin exists
  const existingAdmin = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    console.log('Admin user not found');
    return;
  }

  const adminId = existingAdmin[0].id;

  // Delete candidate profile if exists
  await db
    .delete(candidateProfiles)
    .where(eq(candidateProfiles.userId, adminId));

  // Delete user
  await db
    .delete(users)
    .where(eq(users.email, adminEmail));

  console.log('✅ Deleted admin user:', adminEmail);
}

cleanupAdminUser()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
