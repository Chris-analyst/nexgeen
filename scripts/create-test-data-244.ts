/**
 * Create test data for Feature #244: Cohort capacity race condition
 *
 * This script creates:
 * 1. A cohort with capacity=1
 * 2. Two test students
 */

import { db } from './lib/db/drizzle';
import { users, cohorts, programs } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestData() {
  console.log('Creating test data for Feature #244...\n');

  try {
    // Step 1: Create or get an instructor-led program
    console.log('Step 1: Creating instructor-led program...');
    let program;
    const [existingProgram] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'TEST_244_Program'))
      .limit(1);

    if (existingProgram) {
      program = existingProgram;
      console.log('  ✓ Program already exists:', program.id);
    } else {
      [program] = await db
        .insert(programs)
        .values({
          title: 'TEST_244_Program',
          description: 'Test program for cohort capacity race condition feature #244',
          type: 'instructor_led',
          selfPacedPrice: '0',
          instructorLedPrice: '100',
          isPublished: true,
        })
        .returning();
      console.log('  ✓ Created program:', program.id);
    }

    // Step 2: Create cohort with capacity=1
    console.log('\nStep 2: Creating cohort with capacity=1...');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 7); // Start 7 days from now
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 2); // 2 months duration

    let cohort;
    const [existingCohort] = await db
      .select()
      .from(cohorts)
      .where(eq(cohorts.name, 'TEST_244_Cohort_Capacity_1'))
      .limit(1);

    if (existingCohort) {
      cohort = existingCohort;
      console.log('  ✓ Cohort already exists:', cohort.id);
      console.log('    Current enrollment:', cohort.currentEnrollment, '/', cohort.capacity);
    } else {
      [cohort] = await db
        .insert(cohorts)
        .values({
          programId: program.id,
          name: 'TEST_244_Cohort_Capacity_1',
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          capacity: 1, // Capacity of 1 to test race condition
          currentEnrollment: 0,
          status: 'upcoming',
        })
        .returning();
      console.log('  ✓ Created cohort:', cohort.id);
      console.log('    Capacity:', cohort.capacity);
    }

    // Step 3: Create test student 1
    console.log('\nStep 3: Creating test student 1...');
    let student1;
    const [existingStudent1] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'test_student_1_244@example.com'))
      .limit(1);

    if (existingStudent1) {
      student1 = existingStudent1;
      console.log('  ✓ Student 1 already exists:', student1.id);
    } else {
      const passwordHash = await hashPassword('password123');
      [student1] = await db
        .insert(users)
        .values({
          email: 'test_student_1_244@example.com',
          passwordHash,
          name: 'Test Student 1 - Feature 244',
          role: 'student',
          emailVerified: true,
        })
        .returning();
      console.log('  ✓ Created student 1:', student1.id);
      console.log('    Email:', student1.email);
      console.log('    Password: password123');
    }

    // Step 4: Create test student 2
    console.log('\nStep 4: Creating test student 2...');
    let student2;
    const [existingStudent2] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'test_student_2_244@example.com'))
      .limit(1);

    if (existingStudent2) {
      student2 = existingStudent2;
      console.log('  ✓ Student 2 already exists:', student2.id);
    } else {
      const passwordHash = await hashPassword('password123');
      [student2] = await db
        .insert(users)
        .values({
          email: 'test_student_2_244@example.com',
          passwordHash,
          name: 'Test Student 2 - Feature 244',
          role: 'student',
          emailVerified: true,
        })
        .returning();
      console.log('  ✓ Created student 2:', student2.id);
      console.log('    Email:', student2.email);
      console.log('    Password: password123');
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('TEST DATA CREATED SUCCESSFULLY');
    console.log('='.repeat(60));
    console.log('\nCohort ID:', cohort.id);
    console.log('Cohort Name:', cohort.name);
    console.log('Capacity:', cohort.capacity);
    console.log('Current Enrollment:', cohort.currentEnrollment);
    console.log('\nTest Students:');
    console.log('  Student 1 ID:', student1.id);
    console.log('  Student 1 Email:', student1.email);
    console.log('  Student 2 ID:', student2.id);
    console.log('  Student 2 Email:', student2.email);
    console.log('\nNext steps:');
    console.log('  1. Run concurrent application test');
    console.log('  2. Verify only 1 student gets "pending" status');
    console.log('  3. Verify other student gets "waitlisted" status');
    console.log('  4. Verify currentEnrollment never exceeds capacity');
    console.log('='.repeat(60));

    return {
      cohort,
      student1,
      student2,
    };

  } catch (error) {
    console.error('\n❌ Failed to create test data:', error);
    throw error;
  }
}

// Run script
createTestData()
  .then((data) => {
    console.log('\n✅ Test data ready');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test data creation failed:', error);
    process.exit(1);
  });
