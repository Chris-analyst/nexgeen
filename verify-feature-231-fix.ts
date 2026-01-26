/**
 * Verification script for Feature #231: Certificate date reflects completion
 *
 * This script verifies that certificates are now created with issuedAt = enrollment.completedAt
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
import { generateCertificate } from './lib/utils/certificates';

async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

async function verifyFeature231() {
  const timestamp = Date.now();

  console.log(`\n${'='.repeat(70)}`);
  console.log(`FEATURE #231 VERIFICATION: Certificate date reflects completion`);
  console.log(`${'='.repeat(70)}\n`);

  // Create test program
  const program = await db.insert(programs).values({
    id: crypto.randomUUID(),
    title: `FEATURE_231_VERIFIED - Certificate Date ${timestamp}`,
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
  console.log(`✓ Created program: ${programId}`);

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
    email: `feature-231-verify-${timestamp}@nexgeen.test`,
    passwordHash: await hashPassword('Test123'),
    name: 'Feature 231 Verification Student',
    role: 'student',
    emailVerified: true,
  }).returning();

  const studentId = student[0].id;
  console.log(`✓ Created student: ${student[0].email}`);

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
  console.log(`✓ Created enrollment: ${enrollmentId}`);

  // Simulate program completion over time
  const completionDate = new Date();
  completionDate.setDate(completionDate.getDate() - 2); // Completed 2 days ago
  const completionDateStr = completionDate.toISOString();

  console.log(`\n📅 Simulating program completion...`);
  console.log(`   Program completed on: ${completionDateStr}`);

  // Mark all lessons complete
  for (const lesson of lessonsCreated) {
    await db.insert(lessonProgress).values({
      id: crypto.randomUUID(),
      userId: studentId,
      lessonId: lesson.id,
      isCompleted: true,
      completedAt: completionDate, // All lessons completed on the same day
    });
  }

  // Update enrollment to completed
  await db.update(enrollments)
    .set({
      progressPercentage: 100,
      status: 'completed',
      completedAt: completionDate,  // Program completed 2 days ago
    })
    .where(eq(enrollments.id, enrollmentId));

  console.log(`✓ Enrollment marked as completed`);
  console.log(`   completedAt: ${completionDateStr}`);

  // Wait a moment to simulate time passing before certificate creation
  await new Promise(resolve => setTimeout(resolve, 100));

  // Generate certificate using the NEW function
  console.log(`\n🎖️  Generating certificate...`);
  const certificate = await generateCertificate(enrollmentId);

  console.log(`✓ Certificate created: ${certificate.id}`);
  console.log(`   issuedAt: ${certificate.issuedAt.toISOString()}`);

  // VERIFY THE FIX
  console.log(`\n${'='.repeat(70)}`);
  console.log(`VERIFICATION RESULTS`);
  console.log(`${'='.repeat(70)}`);

  const enrollmentCompletedAt = completionDate;
  const certificateIssuedAt = certificate.issuedAt;

  // Format dates for comparison
  const enrollmentCompletedAtStr = enrollmentCompletedAt.toISOString();
  const certificateIssuedAtStr = certificateIssuedAt.toISOString();

  console.log(`\n📅 Date Comparison:`);
  console.log(`   Enrollment completedAt: ${enrollmentCompletedAtStr}`);
  console.log(`   Certificate issuedAt:   ${certificateIssuedAtStr}`);

  // Check if dates match (within a few milliseconds for precision)
  const timeDiff = Math.abs(
    enrollmentCompletedAt.getTime() - certificateIssuedAt.getTime()
  );

  console.log(`\n⏱️  Time difference: ${timeDiff}ms`);

  if (timeDiff < 100) { // Less than 100ms difference = same timestamp
    console.log(`\n✅ SUCCESS: Certificate issuedAt matches enrollment completedAt!`);
    console.log(`   The certificate date correctly reflects when the student`);
    console.log(`   COMPLETED the program, not when it was created.`);
  } else {
    console.log(`\n❌ FAILURE: Dates don't match!`);
    console.log(`   Expected: ${enrollmentCompletedAtStr}`);
    console.log(`   Got:      ${certificateIssuedAtStr}`);
  }

  console.log(`\n${'='.repeat(70)}`);

  // Get final state
  const [finalEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);

  console.log(`\n📋 Final Database State:`);
  console.log(`   Enrollment.status:           ${finalEnrollment.status}`);
  console.log(`   Enrollment.completedAt:       ${finalEnrollment.completedAt?.toISOString() || 'NULL'}`);
  console.log(`   Certificate.issuedAt:         ${certificate.issuedAt.toISOString()}`);
  console.log(`   Match:                        ${timeDiff < 100 ? '✅ YES' : '❌ NO'}`);

  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n✅ Feature #231 verification complete!`);
  console.log(`\nLogin credentials:`);
  console.log(`   Email:    ${student[0].email}`);
  console.log(`   Password: Test123`);
  console.log(`\nCleanup:`);
  console.log(`   DELETE FROM users WHERE email = '${student[0].email}';`);
  console.log(`   DELETE FROM programs WHERE title LIKE 'FEATURE_231_VERIFIED%';`);
  console.log(`\n${'='.repeat(70)}\n`);

  return timeDiff < 100; // Return true if test passes
}

verifyFeature231()
  .then(passed => {
    if (passed) {
      console.log('🎉 Feature #231 is WORKING correctly!');
      process.exit(0);
    } else {
      console.log('❌ Feature #231 is NOT working correctly!');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Verification failed:', error);
    process.exit(1);
  });
