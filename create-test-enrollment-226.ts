import { db } from './lib/db/drizzle';
import { users, enrollments, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Create test enrollment with specific UTC timestamp for feature #226 testing
 */

async function createTestEnrollment226() {
  try {
    // Check if test user exists
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, 'test226@example.com'));

    let userId: string;

    if (existingUsers.length === 0) {
      // Create test user
      const [newUser] = await db
        .insert(users)
        .values({
          email: 'test226@example.com',
          passwordHash: 'hash',
          name: 'Timezone Test User',
          role: 'student',
          emailVerified: true,
        })
        .returning();

      userId = newUser.id;
      console.log('✅ Created test user:', userId);
    } else {
      userId = existingUsers[0].id;
      console.log('✅ Using existing test user:', userId);
    }

    // Check if test program exists
    const existingPrograms = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'FEATURE_226_TIMEZONE_TEST'));

    let programId: string;

    if (existingPrograms.length === 0) {
      // Create test program
      const [newProgram] = await db
        .insert(programs)
        .values({
          title: 'FEATURE_226_TIMEZONE_TEST',
          description: 'Test program for timezone feature #226',
          selfPacedPrice: 99.99,
          instructorLedPrice: 199.99,
          type: 'both',
          isPublished: true,
          isFeatured: false,
          whatsIncluded: [],
        })
        .returning();

      programId = newProgram.id;
      console.log('✅ Created test program:', programId);
    } else {
      programId = existingPrograms[0].id;
      console.log('✅ Using existing test program:', programId);
    }

    // Delete any existing enrollment for this user/program combo
    await db
      .delete(enrollments)
      .where(eq(enrollments.userId, userId));

    // Create enrollment with specific UTC timestamp
    // Using a specific date: January 15, 2025 at 3:30 PM UTC
    const specificDate = new Date('2025-01-15T15:30:00Z');

    const [newEnrollment] = await db
      .insert(enrollments)
      .values({
        userId: userId,
        programId: programId,
        status: 'active',
        progressPercentage: 0,
        enrolledAt: specificDate,
      })
      .returning();

    console.log('✅ Created test enrollment with specific UTC timestamp');
    console.log('   Enrollment ID:', newEnrollment.id);
    console.log('   Enrolled At (UTC):', specificDate.toISOString());
    console.log('   Enrolled At (Local):', specificDate.toString());
    console.log('');
    console.log('This timestamp should display in user\'s local timezone when viewing the dashboard.');
    console.log('Example displays:');
    console.log('  - PST (UTC-8): Jan 15, 2025, 7:30 AM');
    console.log('  - EST (UTC-5): Jan 15, 2025, 10:30 AM');
    console.log('  - GMT (UTC+0): Jan 15, 2025, 3:30 PM');
    console.log('  - IST (UTC+5:30): Jan 15, 2025, 9:00 PM');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test enrollment:', error);
    process.exit(1);
  }
}

createTestEnrollment226();
