import { db } from './lib/db/drizzle';
import { enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkEnrollments() {
  const userId = '9ed7f19d-3526-4780-87be-3af94638900e';
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  const result = await db.select()
    .from(enrollments)
    .where(eq(enrollments.userId, userId))
    .where(eq(enrollments.programId, programId));

  console.log('Total enrollments for this user/program:', result.length);
  result.forEach((e, i) => {
    console.log(`Enrollment ${i+1}: ID=${e.id}, Status=${e.status}, EnrolledAt=${e.enrolledAt}`);
  });
}

checkEnrollments();
