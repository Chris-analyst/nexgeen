import { db } from './lib/db/drizzle';
import { enrollments, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkEnrollments() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature134@nexgeen.test'))
    .limit(1);

  if (!user) {
    console.log('❌ User not found');
    return;
  }

  console.log('User:', user.email, 'ID:', user.id);

  const userEnrollments = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id));

  console.log('\nCurrent enrollments:', userEnrollments.length);
  userEnrollments.forEach(e => {
    console.log(`- Program ID: ${e.programId}`);
    console.log(`  Enrollment ID: ${e.id}`);
    console.log(`  Status: ${e.status}`);
    console.log(`  Enrolled at: ${e.enrolledAt}`);
  });

  return { user, enrollments: userEnrollments };
}

checkEnrollments().catch(console.error);
