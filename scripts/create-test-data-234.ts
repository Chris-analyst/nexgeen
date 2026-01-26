import { db } from './lib/db/drizzle';
import { users, cohorts, programs, enrollments, liveSessions } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestData() {
  console.log('Creating test data for Feature #234: Countdown for live sessions');

  try {
    // Find or create test user
    let user = await db
      .select()
      .from(users)
      .where(eq(users.email, 'test-feature-234@example.com'))
      .limit(1);

    if (user.length === 0) {
      const [newUser] = await db
        .insert(users)
        .values({
          email: 'test-feature-234@example.com',
          passwordHash: 'test-hash',
          name: 'Test User 234',
          role: 'student',
        })
        .returning();
      user = [newUser];
      console.log('✓ Created test user');
    } else {
      console.log('✓ Found existing test user');
    }

    // Find or create test program
    let program = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'Test Program 234'))
      .limit(1);

    if (program.length === 0) {
      const [newProgram] = await db
        .insert(programs)
        .values({
          title: 'Test Program 234',
          description: 'Test program for feature #234',
          type: 'instructor_led',
          isPublished: true,
        })
        .returning();
      program = [newProgram];
      console.log('✓ Created test program');
    } else {
      console.log('✓ Found existing test program');
    }

    // Find or create test cohort
    let cohort = await db
      .select()
      .from(cohorts)
      .where(eq(cohorts.name, 'Test Cohort 234'))
      .limit(1);

    const now = new Date();
    const startDate = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000); // 5 days ago
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

    if (cohort.length === 0) {
      const [newCohort] = await db
        .insert(cohorts)
        .values({
          programId: program[0].id,
          name: 'Test Cohort 234',
          startDate: startDate.toISOString().split('T')[0], // Convert to date string
          endDate: endDate.toISOString().split('T')[0], // Convert to date string
          capacity: 50,
          currentEnrollment: 1,
          status: 'active',
        })
        .returning();
      cohort = [newCohort];
      console.log('✓ Created test cohort');
    } else {
      console.log('✓ Found existing test cohort');
    }

    // Create enrollment
    let enrollment = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.userId, user[0].id))
      .where(eq(enrollments.cohortId, cohort[0].id))
      .limit(1);

    if (enrollment.length === 0) {
      await db.insert(enrollments).values({
        userId: user[0].id,
        programId: program[0].id,
        cohortId: cohort[0].id,
        status: 'active',
      });
      console.log('✓ Created enrollment');
    } else {
      console.log('✓ Found existing enrollment');
    }

    // Create live sessions with different times
    const sessionTimes = [
      { title: 'Session in 30 seconds', offset: 30 * 1000 },
      { title: 'Session in 5 minutes', offset: 5 * 60 * 1000 },
      { title: 'Session in 1 hour', offset: 60 * 60 * 1000 },
      { title: 'Session in 2 days', offset: 2 * 24 * 60 * 60 * 1000 },
      { title: 'Session already started', offset: -5 * 60 * 1000 },
    ];

    console.log('\nCreating live sessions:');

    for (const session of sessionTimes) {
      const sessionDate = new Date(now.getTime() + session.offset);

      await db.insert(liveSessions).values({
        cohortId: cohort[0].id,
        title: session.title,
        description: `Test session: ${session.title}`,
        sessionDate,
        durationMinutes: 60,
        meetingUrl: 'https://zoom.us/test',
        status: session.offset < 0 ? 'live' : 'upcoming',
      });

      console.log(`  ✓ ${session.title} (${sessionDate.toISOString()})`);
    }

    console.log('\n✅ Test data created successfully!');
    console.log('\nTest credentials:');
    console.log('  Email: test-feature-234@example.com');
    console.log('  Password: (any)');
    console.log('\nCohort ID:', cohort[0].id);
    console.log('  Cohort dashboard URL:', `/cohort/${cohort[0].id}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test data:', error);
    process.exit(1);
  }
}

createTestData();
