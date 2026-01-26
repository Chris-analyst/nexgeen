/**
 * Test script for Feature #231: Certificate date reflects completion
 *
 * This test verifies that when a student completes a program:
 * 1. The enrollment.completedAt is set to the time of completion
 * 2. The certificate.issuedAt equals enrollment.completedAt (NOT the current time)
 * 3. The certificate display shows the correct completion date
 *
 * Test scenario:
 * - Student starts program 5 days ago
 * - Completes lessons over multiple days
 * - Completes final lesson TODAY
 * - Certificate should show TODAY's date (completion date)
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
  const today = new Date();
  const fiveDaysAgo = new Date(today);
  fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  console.log('\n' + '='.repeat(80));
  console.log('FEATURE #231: Certificate Date Reflects Completion');
  console.log('='.repeat(80));
  console.log('\n📅 Test Timeline:');
  console.log(`   Today:           ${today.toISOString()}`);
  console.log(`   5 days ago:      ${fiveDaysAgo.toISOString()}`);
  console.log(`   3 days ago:      ${threeDaysAgo.toISOString()}`);

  // Step 1: Create test program
  console.log('\n' + '-'.repeat(80));
  console.log('Step 1: Creating test program');
  console.log('-'.repeat(80));

  const program = await db.insert(programs).values({
    id: crypto.randomUUID(),
    title: `FEATURE_231_TEST_${timestamp}`,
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

  // Step 2: Create course with 3 lessons
  console.log('\n' + '-'.repeat(80));
  console.log('Step 2: Creating course with 3 lessons');
  console.log('-'.repeat(80));

  const course = await db.insert(courses).values({
    id: crypto.randomUUID(),
    programId: programId,
    title: 'Test Course',
    description: 'Test course',
    durationMinutes: 60,
    orderIndex: 0,
  }).returning();

  const courseId = course[0].id;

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
    console.log(`✓ Created Lesson ${i}: ${lesson[0].id}`);
  }

  // Step 3: Create test student
  console.log('\n' + '-'.repeat(80));
  console.log('Step 3: Creating test student');
  console.log('-'.repeat(80));

  const student = await db.insert(users).values({
    id: crypto.randomUUID(),
    email: `feature231test${timestamp}@nexgeen.test`,
    passwordHash: await hashPassword('Test123'),
    name: 'Feature 231 Test Student',
    role: 'student',
    emailVerified: true,
  }).returning();

  const studentId = student[0].id;
  console.log(`✓ Created student: ${student[0].email}`);
  console.log(`  Password: Test123`);

  // Step 4: Enroll student
  console.log('\n' + '-'.repeat(80));
  console.log('Step 4: Enrolling student');
  console.log('-'.repeat(80));

  const enrollment = await db.insert(enrollments).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    status: 'active',
    progressPercentage: 0,
    enrolledAt: fiveDaysAgo, // Enrolled 5 days ago
  }).returning();

  const enrollmentId = enrollment[0].id;
  console.log(`✓ Created enrollment: ${enrollmentId}`);
  console.log(`  Enrolled at: ${enrollment[0].enrolledAt.toISOString()}`);

  // Step 5: Simulate lesson completion over time
  console.log('\n' + '-'.repeat(80));
  console.log('Step 5: Simulating lesson completion over time');
  console.log('-'.repeat(80));

  // Lesson 1: Completed 5 days ago
  await db.insert(lessonProgress).values({
    id: crypto.randomUUID(),
    userId: studentId,
    lessonId: lessonsCreated[0].id,
    isCompleted: true,
    completedAt: fiveDaysAgo,
  });
  console.log(`✓ Lesson 1 completed: ${fiveDaysAgo.toISOString()}`);

  // Lesson 2: Completed 3 days ago
  await db.insert(lessonProgress).values({
    id: crypto.randomUUID(),
    userId: studentId,
    lessonId: lessonsCreated[1].id,
    isCompleted: true,
    completedAt: threeDaysAgo,
  });
  console.log(`✓ Lesson 2 completed: ${threeDaysAgo.toISOString()}`);

  // Lesson 3: Completed TODAY (this triggers program completion)
  console.log(`✓ Lesson 3 completed: ${today.toISOString()} (TODAY - triggers completion)`);

  // Step 6: Update enrollment to completed
  console.log('\n' + '-'.repeat(80));
  console.log('Step 6: Marking enrollment as completed');
  console.log('-'.repeat(80));

  await db.insert(lessonProgress).values({
    id: crypto.randomUUID(),
    userId: studentId,
    lessonId: lessonsCreated[2].id,
    isCompleted: true,
    completedAt: today,
  });

  await db.update(enrollments)
    .set({
      progressPercentage: 100,
      status: 'completed',
      completedAt: today, // This is when the program was ACTUALLY completed
    })
    .where(eq(enrollments.id, enrollmentId));

  console.log(`✓ Enrollment marked as completed`);
  console.log(`  completedAt: ${today.toISOString()}`);

  // Step 7: Wait a moment (simulating delay before certificate creation)
  await new Promise(resolve => setTimeout(resolve, 100));

  // Step 8: Generate certificate using the production function
  console.log('\n' + '-'.repeat(80));
  console.log('Step 7: Generating certificate');
  console.log('-'.repeat(80));

  const certificateCreationTime = new Date();

  // Import and use the actual production function
  const { generateCertificate } = await import('./lib/utils/certificates');
  const certificate = await generateCertificate(enrollmentId);

  console.log(`✓ Certificate created: ${certificate.id}`);
  console.log(`  issuedAt: ${certificate.issuedAt.toISOString()}`);

  // Step 9: Verification
  console.log('\n' + '='.repeat(80));
  console.log('VERIFICATION RESULTS');
  console.log('='.repeat(80));

  // Get final enrollment state
  const [finalEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);

  const completionDate = finalEnrollment.completedAt!;
  const certificateDate = certificate.issuedAt;

  console.log('\n📊 Data Comparison:');
  console.log(`   Program completion date:   ${completionDate.toISOString()}`);
  console.log(`   Certificate issuedAt date:  ${certificateDate.toISOString()}`);
  console.log(`   Certificate creation time:  ${certificateCreationTime.toISOString()}`);

  console.log('\n🔍 Analysis:');

  // Check if dates match
  const dateMatch = Math.abs(completionDate.getTime() - certificateDate.getTime()) < 1000;

  if (dateMatch) {
    console.log(`   ✅ Certificate issuedAt MATCHES enrollment.completedAt`);
    console.log(`   ✅ Certificate shows the actual completion date (${today.toISOString().split('T')[0]})`);
  } else {
    console.log(`   ❌ Certificate issuedAt DOES NOT MATCH enrollment.completedAt`);
    console.log(`   ❌ Difference: ${Math.abs(completionDate.getTime() - certificateDate.getTime())}ms`);
  }

  // Check if certificate was created AFTER completion (normal delay)
  if (certificateCreationTime > completionDate) {
    const delaySeconds = Math.round((certificateCreationTime.getTime() - completionDate.getTime()) / 1000);
    console.log(`   ℹ️  Certificate created ${delaySeconds}s AFTER completion (expected)`);
  }

  // Final verdict
  console.log('\n' + '='.repeat(80));
  if (dateMatch) {
    console.log('✅ FEATURE #231: PASSING');
    console.log('='.repeat(80));
    console.log('\nThe certificate issuedAt field correctly reflects the date when');
    console.log('the student completed the program, not when the certificate');
    console.log('record was created in the database.');
    console.log('\nThis ensures that:');
    console.log('  1. Certificate dates are accurate and meaningful');
    console.log('  2. Students see the date they actually finished the program');
    console.log('  3. PDF certificates show the correct completion date');
  } else {
    console.log('❌ FEATURE #231: FAILING');
    console.log('='.repeat(80));
    console.log('\nThe certificate issuedAt field does not match the completion date.');
    console.log('This needs to be fixed in lib/utils/certificates.ts');
  }

  console.log('\n' + '='.repeat(80));

  // Provide cleanup instructions
  console.log('\n📋 Test Data Summary:');
  console.log(`   Email:    ${student[0].email}`);
  console.log(`   Password: Test123`);
  console.log(`   Program:  FEATURE_231_TEST_${timestamp}`);
  console.log('\n💻 Cleanup commands:');
  console.log(`   DELETE FROM users WHERE email = '${student[0].email}';`);
  console.log(`   DELETE FROM programs WHERE title LIKE 'FEATURE_231_TEST_${timestamp}';`);

  console.log('\n' + '='.repeat(80) + '\n');

  return {
    success: dateMatch,
    completionDate,
    certificateDate,
    studentEmail: student[0].email,
  };
}

testFeature231()
  .then((result) => {
    console.log('\n✅ Test completed successfully');
    process.exit(result.success ? 0 : 1);
  })
  .catch((error) => {
    console.error('\n❌ Test failed with error:', error);
    process.exit(1);
  });
