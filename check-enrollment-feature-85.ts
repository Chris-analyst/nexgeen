import { db } from './lib/db/drizzle';
import { enrollments, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkEnrollment() {
  const [testUser] = await db.select().from(users).where(eq(users.email, 'feature85test@example.com')).limit(1);

  if (testUser) {
    const userEnrollments = await db.select().from(enrollments).where(eq(enrollments.userId, testUser.id));

    console.log('Found', userEnrollments.length, 'enrollment(s) for test student:');

    for (const enrollment of userEnrollments) {
      console.log('  Enrollment ID:', enrollment.id);
      console.log('    Program ID:', enrollment.programId);
      console.log('    Cohort ID:', enrollment.cohortId);
      console.log('    Status:', enrollment.status);
      console.log('    Progress:', enrollment.progressPercentage + '%');
      console.log('    Enrolled At:', enrollment.enrolledAt);
      console.log('');
    }

    if (userEnrollments.length > 0) {
      console.log('✅ ENROLLMENT WAS CREATED SUCCESSFULLY!');
    } else {
      console.log('❌ NO ENROLLMENT FOUND - Approval may have failed');
    }
  }

  process.exit(0);
}

checkEnrollment().catch(console.error);
