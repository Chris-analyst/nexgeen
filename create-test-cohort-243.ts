import { db } from './lib/db/drizzle';
import { cohorts, programs, courses, users, applications } from './lib/db/schema';
import * as bcrypt from 'bcryptjs';

async function createTestData() {
  console.log('Creating test data for feature #243...');

  // Create a test program
  const [program] = await db.insert(programs).values({
    title: 'Test Program for Feature 243',
    description: 'A test program for testing application approval race conditions',
    type: 'instructor_led',
    selfPacedPrice: '999',
    instructorLedPrice: '1499',
    isPublished: true,
  }).returning();

  console.log('✓ Program created:', program.id);

  // Create a course for the program
  const [course] = await db.insert(courses).values({
    programId: program.id,
    title: 'Test Course 243',
    description: 'Test course',
    durationMinutes: 60,
    orderIndex: 0,
  }).returning();

  console.log('✓ Course created:', course.id);

  // Create a cohort
  const [cohort] = await db.insert(cohorts).values({
    programId: program.id,
    name: 'Test Cohort 243',
    startDate: new Date('2025-02-01'),
    endDate: new Date('2025-04-01'),
    capacity: 10,
    currentEnrollment: 0,
    status: 'upcoming',
  }).returning();

  console.log('✓ Cohort created:', cohort.id);

  // Create a test student
  const [student] = await db.insert(users).values({
    name: 'Test Student 243',
    email: 'student243@test.com',
    passwordHash: await bcrypt.hash('test123', 10),
    role: 'student',
  }).returning();

  console.log('✓ Student created:', student.id);

  // Create a pending application
  const [application] = await db.insert(applications).values({
    userId: student.id,
    cohortId: cohort.id,
    status: 'pending',
    appliedAt: new Date(),
  }).returning();

  console.log('✓ Application created:', application.id);
  console.log('');
  console.log('TEST DATA CREATED:');
  console.log('==================');
  console.log('Program ID:', program.id);
  console.log('Cohort ID:', cohort.id);
  console.log('Student ID:', student.id);
  console.log('Application ID:', application.id);
  console.log('');
  console.log('You can now test the race condition at /admin/applications');

  process.exit(0);
}

createTestData().catch(console.error);
