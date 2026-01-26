/**
 * Regression test data creation for Feature #231
 * Creates a completed enrollment with certificate to verify date matching
 */

import { db } from './lib/db/drizzle';
import {
  users,
  programs,
  courses,
  lessons,
  enrollments,
  lessonProgress,
  certificates,
} from './lib/db/schema';
import bcrypt from 'bcryptjs';

const TEST_EMAIL = 'regression-231-test@example.com';
const TEST_PASSWORD = 'Test123456';

async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

async function createRegressionTestData() {
  const timestamp = Date.now();
  const today = new Date();

  console.log('\n' + '='.repeat(80));
  console.log('FEATURE #231 REGRESSION TEST - Creating Test Data');
  console.log('='.repeat(80) + '\n');

  // Clean up any existing test data first
  console.log('Step 1: Cleaning up old test data...');
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_EMAIL))
    .limit(1);

  if (existingUser) {
    await db.delete(users).where(eq(users.id, existingUser.id));
    console.log('✓ Cleaned up old test user');
  }

  // Create test program
  console.log('\nStep 2: Creating test program...');
  const program = await db.insert(programs).values({
    id: crypto.randomUUID(),
    title: `Regression Test Program 231 - ${timestamp}`,
    description: 'Test program for certificate date regression test',
    thumbnailUrl: '/test-thumbnail.jpg',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
    whatsIncluded: ['Test course'],
  }).returning();

  const programId = program[0].id;
  console.log(`✓ Created program: ${program[0].title}`);

  // Create course with 2 lessons
  console.log('\nStep 3: Creating course and lessons...');
  const course = await db.insert(courses).values({
    id: crypto.randomUUID(),
    programId: programId,
    title: 'Regression Test Course',
    description: 'Quick test course',
    durationMinutes: 40,
    orderIndex: 0,
  }).returning();

  const courseId = course[0].id;

  const lessonsCreated = [];
  for (let i = 1; i <= 2; i++) {
    const lesson = await db.insert(lessons).values({
      id: crypto.randomUUID(),
      courseId: courseId,
      title: `Lesson ${i}`,
      content: `Content for lesson ${i}`,
      durationMinutes: 20,
      orderIndex: i - 1,
    }).returning();
    lessonsCreated.push(lesson[0]);
  }
  console.log(`✓ Created 2 lessons`);

  // Create test student
  console.log('\nStep 4: Creating test student...');
  const student = await db.insert(users).values({
    id: crypto.randomUUID(),
    email: TEST_EMAIL,
    passwordHash: await hashPassword(TEST_PASSWORD),
    name: 'Regression Test User 231',
    role: 'student',
    emailVerified: true,
  }).returning();

  const studentId = student[0].id;
  console.log(`✓ Created student: ${student[0].email}`);

  // Enroll and complete program
  console.log('\nStep 5: Creating completed enrollment...');
  const enrollment = await db.insert(enrollments).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    status: 'completed',
    progressPercentage: 100,
    enrolledAt: today,
    completedAt: today,
  }).returning();

  const enrollmentId = enrollment[0].id;
  console.log(`✓ Created enrollment (completed)`);
  console.log(`  Enrollment date: ${today.toISOString()}`);
  console.log(`  Completion date: ${today.toISOString()}`);

  // Mark all lessons as completed
  console.log('\nStep 6: Marking lessons as completed...');
  for (const lesson of lessonsCreated) {
    await db.insert(lessonProgress).values({
      id: crypto.randomUUID(),
      userId: studentId,
      lessonId: lesson.id,
      isCompleted: true,
      completedAt: today,
    });
  }
  console.log(`✓ Marked all lessons as completed`);

  // Create certificate with issuedAt = completedAt
  console.log('\nStep 7: Creating certificate...');
  const certificate = await db.insert(certificates).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    certificateUrl: `/certificates/${studentId}/${programId}.pdf`,
    issuedAt: today, // This should match enrollment.completedAt
  }).returning();

  console.log(`✓ Created certificate`);
  console.log(`  Certificate ID: ${certificate[0].id}`);
  console.log(`  Issued At: ${certificate[0].issuedAt.toISOString()}`);
  console.log(`  Expected: ${today.toISOString()}`);

  console.log('\n' + '='.repeat(80));
  console.log('✅ REGRESSION TEST DATA CREATED');
  console.log('='.repeat(80));
  console.log('\n📋 Test credentials:');
  console.log(`   Email:    ${TEST_EMAIL}`);
  console.log(`   Password: ${TEST_PASSWORD}`);
  console.log('\n📅 Key dates to verify:');
  console.log(`   Completion date: ${today.toISOString().split('T')[0]}`);
  console.log(`   Certificate date: ${certificate[0].issuedAt.toISOString().split('T')[0]}`);
  console.log('\n✅ These should MATCH in the UI');
  console.log('\n' + '='.repeat(80) + '\n');

  return {
    user: student[0],
    program: program[0],
    enrollment: enrollment[0],
    certificate: certificate[0],
  };
}

import { eq } from 'drizzle-orm';

createRegressionTestData()
  .then((data) => {
    console.log('Test data ready for regression testing');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error creating test data:', error);
    process.exit(1);
  });
