import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function deleteTestUser() {
  const email = 'test-delete-162@nexgeen.test';

  // Find the user first
  const existingUsers = await db.select().from(users).where(eq(users.email, email));

  if (existingUsers.length === 0) {
    console.log('User not found:', email);
    return;
  }

  const userToDelete = existingUsers[0];
  console.log('Found user:', userToDelete.email, '(ID:', userToDelete.id, ')');

  // Delete the user (hard delete to trigger cascade)
  await db.delete(users).where(eq(users.email, email));

  console.log('✓ Deleted test user:', email);
  console.log('  User ID was:', userToDelete.id);
}

deleteTestUser().catch(console.error);
