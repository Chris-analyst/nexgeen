import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function createEnrollment() {
  try {
    // Get admin user
    const usrs = await db.select().from(users).where(eq(users.email, 'feature256900@test.com')).limit(1);
    if (usrs.length === 0) {
      console.log('ADMIN_NOT_FOUND');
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
      console.log('USER_ID:', user.id);
      console.log('PROGRAM_ID:', program.id);
      return;
    }

    // Create enrollment
    const newEnrollment = await db.insert(enrollments).values({
      userId: user.id,
      programId: program.id,
      status: 'active',
      progressPercentage: 0,
    }).returning();

    console.log('ENROLLMENT_CREATED');
    console.log('USER_ID:', user.id);
    console.log('PROGRAM_ID:', program.id);
    console.log('ENROLLMENT_ID:', newEnrollment[0].id);
  } catch (error) {
    console.error('Error:', error);
  }
}

createEnrollment();
