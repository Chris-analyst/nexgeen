import { db } from './lib/db/drizzle';
import { users, enrollments, programs } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupTestData() {
  // Delete enrollments first (foreign key constraint)
  const testStudentEmails = [
    'student-254-1@example.com',
    'student-254-2@example.com',
    'student-254-3@example.com',
    'student-254-4@example.com',
  ];

  // Get user IDs
  const testUsers = await db.select().from(users).where(
    or(
      ...testStudentEmails.map(email => eq(users.email, email))
    )
  );

  const userIds = testUsers.map(u => u.id);

  // Delete enrollments
  if (userIds.length > 0) {
    await db.delete(enrollments).where(
      or(
        ...userIds.map(id => eq(enrollments.userId, id))
      )
    );
    console.log('Deleted enrollments for test users');
  }

  // Delete programs
  await db.delete(programs).where(
    or(
      eq(programs.title, 'Web Development Bootcamp - Feature 254 Test'),
      eq(programs.title, 'Data Science Fundamentals - Feature 254 Test')
    )
  );
  console.log('Deleted test programs');

  // Delete users
  await db.delete(users).where(
    or(
      ...testStudentEmails.map(email => eq(users.email, email))
    )
  );
  console.log('Deleted test users');

  // Delete admin user
  await db.delete(users).where(eq(users.email, 'admin-254@example.com'));
  console.log('Deleted admin user');

  console.log('\n✓ Test data cleanup complete!');
  process.exit(0);
}

cleanupTestData().catch(console.error);
