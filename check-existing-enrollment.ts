import { db } from './lib/db/drizzle';
import { users, programs, enrollments } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function checkTestData() {
  // Check for any test user with enrollment
  const testEnrollments = await db
    .select({
      userId: enrollments.userId,
      programId: enrollments.programId,
      userEmail: users.email,
      programTitle: programs.title,
      enrollmentId: enrollments.id
    })
    .from(enrollments)
    .innerJoin(users, eq(enrollments.userId, users.id))
    .innerJoin(programs, eq(enrollments.programId, programs.id))
    .limit(1);

  if (testEnrollments.length > 0) {
    console.log('Found existing test enrollment:');
    console.log('User:', testEnrollments[0].userEmail);
    console.log('Program:', testEnrollments[0].programTitle);
    console.log('Enrollment ID:', testEnrollments[0].enrollmentId);
    console.log('User ID:', testEnrollments[0].userId);
    console.log('Program ID:', testEnrollments[0].programId);
  } else {
    console.log('No existing enrollments found');
  }
}

checkTestData().catch(console.error);
