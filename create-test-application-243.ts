import { db } from './lib/db/drizzle';
import { applications, users, cohorts, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestApplication() {
  try {
    console.log('Creating test application for feature #243...');

    // Find or create a test user
    let user = await db.query.users.findFirst({
      where: eq(users.email, 'test_student_243@example.com'),
    });

    if (!user) {
      console.log('Creating test user...');
      const [newUser] = await db
        .insert(users)
        .values({
          name: 'Test Student 243',
          email: 'test_student_243@example.com',
          passwordHash: 'hash',
          role: 'student',
        })
        .returning();
      user = newUser;
      console.log('✓ Test user created:', user.id);
    }

    // Find a cohort to apply to
    const cohort = await db.query.cohorts.findFirst();

    if (!cohort) {
      console.error('❌ No cohort found. Please create a cohort first.');
      process.exit(1);
    }

    console.log('✓ Found cohort:', cohort.id, cohort.name);

    // Create a pending application
    const [application] = await db
      .insert(applications)
      .values({
        userId: user.id,
        cohortId: cohort.id,
        status: 'pending',
        appliedAt: new Date(),
      })
      .returning();

    console.log('✓ Test application created:', application.id);
    console.log('');
    console.log('TEST DATA CREATED:');
    console.log('==================');
    console.log('Application ID:', application.id);
    console.log('User:', user.name, `(${user.email})`);
    console.log('Cohort:', cohort.name);
    console.log('Status: pending');
    console.log('');
    console.log('You can now test concurrent approval/rejection requests.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test application:', error);
    process.exit(1);
  }
}

createTestApplication();
