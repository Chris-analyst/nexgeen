import { db } from './lib/db/drizzle';
import { enrollments, users } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function cleanupFeature56() {
  try {
    // Get test user
    const usrs = await db.select().from(users).where(eq(users.email, 'feature56@test.com')).limit(1);
    if (usrs.length === 0) {
      console.log('USER_NOT_FOUND');
      return;
    }
    const user = usrs[0];

    // Delete enrollments
    const deletedEnrollments = await db.delete(enrollments)
      .where(eq(enrollments.userId, user.id))
      .returning();

    // Delete user
    const deletedUser = await db.delete(users)
      .where(eq(users.id, user.id))
      .returning();

    console.log('CLEANUP_COMPLETE');
    console.log('Deleted enrollments:', deletedEnrollments.length);
    console.log('Deleted user:', deletedUser[0].email);
  } catch (error) {
    console.error('Error:', error);
  }
}

cleanupFeature56();
