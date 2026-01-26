import { db } from './lib/db/drizzle';
import { users, enrollments } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function checkTestUsers() {
  // Get test users
  const testUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'testuser11@nexgeen.test'))
    .limit(1);

  if (testUsers.length > 0) {
    const user = testUsers[0];
    console.log('Test user found:', user.email, 'ID:', user.id);

    // Check enrollments
    const userEnrollments = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.userId, user.id));

    console.log('Current enrollments:', userEnrollments.length);
    userEnrollments.forEach(e => {
      console.log(`- Program: ${e.programId}, Status: ${e.status}, ID: ${e.id}`);
    });

    return user;
  } else {
    console.log('No test user found');
    return null;
  }
}

checkTestUsers().catch(console.error);
