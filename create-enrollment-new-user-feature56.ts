import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function createEnrollment() {
  try {
    // Get user
    const usrs = await db.select().from(users).where(eq(users.email, 'feature56@test.com')).limit(1);
    if (usrs.length === 0) {
      console.log('USER_NOT_FOUND');
      return;
    }
    const user = usrs[0];

    // Get program
    const progs = await db.select().from(programs).where(eq(programs.title, 'Test Program 160-A')).limit(1);
    if (progs.length === 0) {
      console.log('PROGRAM_NOT_FOUND');
      return;
    }
    const program = progs[0];

    // Check if enrollment already exists
    const existing = await db.select().from(enrollments).where(
      and(
        eq(enrollments.userId, user.id),
        eq(enrollments.programId, program.id)
      )
    ).limit(1);

    if (existing.length > 0) {
      console.log('ENROLLMENT_EXISTS');
      return;
    }

    // Create enrollment
    await db.insert(enrollments).values({
      userId: user.id,
      programId: program.id,
      status: 'active',
      progressPercentage: 0,
    });

    console.log('ENROLLMENT_CREATED');
    console.log('USER_EMAIL:', user.email);
    console.log('PROGRAM_TITLE:', program.title);
  } catch (error) {
    console.error('Error:', error);
  }
}

createEnrollment();
