/**
 * Test script to verify Feature #231: Certificate date reflects completion
 *
 * Current behavior: Certificates are created with issuedAt = new Date() (time of creation)
 * Expected behavior: Certificates should have issuedAt = enrollment.completedAt (time of program completion)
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
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

async function testFeature231() {
  const timestamp = Date.now();

  // Create test program
  const program = await db.insert(programs).values({
    id: crypto.randomUUID(),
    title: `FEATURE_231_TEST - Certificate Date ${timestamp}`,
    description: 'Test program for certificate date verification',
    thumbnailUrl: '/test-thumbnail.jpg',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
    whatsIncluded: ['Test course'],
  }).returning();

  const programId = program[0].id;
  console.log(`\n✓ Created program: ${programId}`);

  // Create course
  const course = await db.insert(courses).values({
    id: crypto.randomUUID(),
    programId: programId,
    title: 'Test Course',
    description: 'Test course',
    durationMinutes: 60,
    orderIndex: 0,
  }).returning();

  const courseId = course[0].id;

  // Create lessons
  const lessonsCreated = [];
  for (let i = 1; i <= 3; i++) {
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
  console.log(`✓ Created 3 lessons`);

  // Create test student
  const student = await db.insert(users).values({
    id: crypto.randomUUID(),
    email: `feature-231-test-${timestamp}@nexgeen.test`,
    passwordHash: await hashPassword('Test123'),
    name: 'Feature 231 Test Student',
    role: 'student',
    emailVerified: true,
  }).returning();

  const studentId = student[0].id;
  console.log(`✓ Created student: ${student[0].email}`);
  console.log(`  Password: Test123`);

  // Enroll student
  const enrollment = await db.insert(enrollments).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    status: 'active',
    progressPercentage: 0,
    enrolledAt: new Date(),
  }).returning();

  const enrollmentId = enrollment[0].id;
  console.log(`\n✓ Created enrollment: ${enrollmentId}`);
  console.log(`  Enrolled at: ${enrollment[0].enrolledAt.toISOString()}`);

  // SIMULATE: Student completes program over time
  // Lesson 1 completed on Day 1
  const day1Date = new Date();
  day1Date.setDate(day1Date.getDate() - 5);

  await db.insert(lessonProgress).values({
    id: crypto.randomUUID(),
    userId: studentId,
    lessonId: lessonsCreated[0].id,
    isCompleted: true,
    completedAt: day1Date,
  });
  console.log(`\n✓ Lesson 1 completed: ${day1Date.toISOString()}`);

  // Lesson 2 completed on Day 3
  const day3Date = new Date();
  day3Date.setDate(day3Date.getDate() - 3);

  await db.insert(lessonProgress).values({
    id: crypto.randomUUID(),
    userId: studentId,
    lessonId: lessonsCreated[1].id,
    isCompleted: true,
    completedAt: day3Date,
  });
  console.log(`✓ Lesson 2 completed: ${day3Date.toISOString()}`);

  // Lesson 3 completed TODAY (program completion)
  const completionDate = new Date();
  const completionDateStr = completionDate.toISOString();

  await db.insert(lessonProgress).values({
    id: crypto.randomUUID(),
    userId: studentId,
    lessonId: lessonsCreated[2].id,
    isCompleted: true,
    completedAt: completionDate,
  });
  console.log(`✓ Lesson 3 completed: ${completionDateStr}`);

  // Update enrollment to completed with completion date
  await db.update(enrollments)
    .set({
      progressPercentage: 100,
      status: 'completed',
      completedAt: completionDate,  // This is when the program was ACTUALLY completed
    })
    .where(eq(enrollments.id, enrollmentId));

  console.log(`\n✓ Enrollment marked as completed`);
  console.log(`  completedAt: ${completionDateStr}`);

  // Wait a moment to simulate delay before certificate creation
  await new Promise(resolve => setTimeout(resolve, 100));

  // NOW: Create certificate (THIS IS WHERE THE BUG IS)
  // Current implementation: issuedAt = new Date() (time of creation)
  // Expected: issuedAt = enrollment.completedAt (time of completion)
  const certificateCreatedDate = new Date();
  const certificateCreatedDateStr = certificateCreatedDate.toISOString();

  const certificate = await db.insert(certificates).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    certificateUrl: `/certificates/${studentId}/${programId}.pdf`,
    issuedAt: new Date(),  // BUG: This should be enrollment.completedAt
  }).returning();

  console.log(`\n✓ Certificate created: ${certificate[0].id}`);
  console.log(`  issuedAt: ${certificate[0].issuedAt.toISOString()}`);

  // VERIFY THE BUG
  console.log(`\n${'='.repeat(70)}`);
  console.log(`FEATURE #231 VERIFICATION`);
  console.log(`${'='.repeat(70)}`);
  console.log(`\n📅 Timeline Analysis:`);
  console.log(`   Program completion time:   ${completionDateStr}`);
  console.log(`   Certificate created time:   ${certificateCreatedDateStr}`);
  console.log(`   Certificate issuedAt field:  ${certificate[0].issuedAt.toISOString()}`);
  console.log(`\n❌ BUG DETECTED:`);
  console.log(`   Certificate issuedAt shows: ${certificate[0].issuedAt.toISOString()}`);
  console.log(`   Should show (completedAt):  ${completionDateStr}`);
  console.log(`\n   The certificate date should reflect when the student COMPLETED`);
  console.log(`   the program, not when the certificate record was created.`);
  console.log(`\n${'='.repeat(70)}`);

  // Get final enrollment state for verification
  const [finalEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);

  console.log(`\n📋 Current Database State:`);
  console.log(`   Enrollment.status:           ${finalEnrollment.status}`);
  console.log(`   Enrollment.completedAt:       ${finalEnrollment.completedAt?.toISOString() || 'NULL'}`);
  console.log(`   Certificate.issuedAt:         ${certificate[0].issuedAt.toISOString()}`);
  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n✅ Test data created successfully!`);
  console.log(`\nLogin credentials:`);
  console.log(`   Email:    ${student[0].email}`);
  console.log(`   Password: Test123`);
  console.log(`\nCleanup command:`);
  console.log(`   DELETE FROM users WHERE email = '${student[0].email}';`);
  console.log(`   DELETE FROM programs WHERE title LIKE 'FEATURE_231_TEST%';`);
  console.log(`\n${'='.repeat(70)}`);
}

testFeature231().catch(console.error);
