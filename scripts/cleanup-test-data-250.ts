import { db } from './lib/db/drizzle';
import { users, enrollments, programs, courses, lessons } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #250...');

  const testEmails = [
    'admin-250@example.com',
    'student-250-1@example.com',
    'student-250-2@example.com',
    'student-250-3@example.com',
    'student-250-4@example.com',
  ];

  const testPrograms = [
    'Full Stack Development 250',
    'Data Science Bootcamp 250',
  ];

  // Delete enrollments first (due to foreign key constraints)
  for (const email of testEmails) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (user) {
      await db.delete(enrollments).where(eq(enrollments.userId, user.id));
      console.log('✓ Deleted enrollments for:', email);
    }
  }

  // Delete programs (this will cascade to courses and lessons)
  for (const programTitle of testPrograms) {
    const [program] = await db.select().from(programs).where(eq(programs.title, programTitle));
    if (program) {
      await db.delete(programs).where(eq(programs.id, program.id));
      console.log('✓ Deleted program:', programTitle);
    }
  }

  // Delete users
  for (const email of testEmails) {
    await db.delete(users).where(eq(users.email, email));
    console.log('✓ Deleted user:', email);
  }

  console.log('\n✅ Test data cleanup complete!');
  process.exit(0);
}

cleanupTestData().catch(console.error);
