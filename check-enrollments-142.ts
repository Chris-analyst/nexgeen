import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkEnrollments() {
  const result = await db
    .select({
      userId: enrollments.userId,
      userEmail: users.email,
      programId: enrollments.programId,
      programTitle: programs.title,
      status: enrollments.status,
    })
    .from(enrollments)
    .leftJoin(users, eq(enrollments.userId, users.id))
    .leftJoin(programs, eq(enrollments.programId, programs.id))
    .limit(5);

  if (result.length > 0) {
    console.log('Found enrollments:');
    result.forEach((enrollment, i) => {
      console.log(`\n${i + 1}. User: ${enrollment.userEmail}`);
      console.log(`   Program: ${enrollment.programTitle}`);
      console.log(`   Status: ${enrollment.status}`);
    });
  } else {
    console.log('No enrollments found');
  }
  process.exit(0);
}

checkEnrollments().catch(console.error);
