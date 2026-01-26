/**
 * Feature #160: Enrollment cleanup on user deletion
 *
 * This script verifies that when a user is deleted:
 * 1. All enrollments are cascade deleted
 * 2. All lesson_progress records are cascade deleted
 * 3. All other user-related data is cascade deleted
 */

import { db } from './lib/db/drizzle';
import {
  users,
  enrollments,
  lessonProgress,
  candidateProfiles,
  applications,
  consultations,
  orders,
  certificates,
  savedCandidates,
  activityLogs,
  successTokens,
  programs,
  courses,
  lessons,
} from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

async function verifyFeature160() {
  console.log('=== Feature #160: Enrollment cleanup on user deletion ===\n');

  // Step 1: Create test user
  console.log('Step 1: Creating test user...');
  const testEmail = `feature-160-test-${Date.now()}@example.com`;
  const passwordHash = await hashPassword('TestPassword123');

  const [newUser] = await db
    .insert(users)
    .values({
      email: testEmail,
      passwordHash,
      name: 'Feature 160 Test User',
      role: 'student',
    })
    .returning();

  console.log(`✓ User created: ${newUser.id}`);
  console.log(`  Email: ${newUser.email}\n`);

  // Step 2: Create test program with course and lesson
  console.log('Step 2: Creating test program, course, and lesson...');

  const [newProgram] = await db
    .insert(programs)
    .values({
      title: 'Feature 160 Test Program',
      description: 'Test program for feature 160',
      selfPacedPrice: '100',
      instructorLedPrice: '200',
      type: 'self_paced',
      isPublished: true,
    })
    .returning();

  console.log(`✓ Program created: ${newProgram.id}`);

  const [newCourse] = await db
    .insert(courses)
    .values({
      programId: newProgram.id,
      title: 'Feature 160 Test Course',
      description: 'Test course',
      durationMinutes: 60,
      orderIndex: 0,
    })
    .returning();

  console.log(`✓ Course created: ${newCourse.id}`);

  const [newLesson] = await db
    .insert(lessons)
    .values({
      courseId: newCourse.id,
      title: 'Feature 160 Test Lesson',
      content: 'Test lesson content',
      durationMinutes: 30,
      orderIndex: 0,
    })
    .returning();

  console.log(`✓ Lesson created: ${newLesson.id}\n`);

  // Step 3: Create enrollment
  console.log('Step 3: Creating enrollment...');

  const [newEnrollment] = await db
    .insert(enrollments)
    .values({
      userId: newUser.id,
      programId: newProgram.id,
      status: 'active',
      progressPercentage: 50,
    })
    .returning();

  console.log(`✓ Enrollment created: ${newEnrollment.id}`);
  console.log(`  User ID: ${newEnrollment.userId}`);
  console.log(`  Program ID: ${newEnrollment.programId}\n`);

  // Step 4: Create lesson progress
  console.log('Step 4: Creating lesson progress...');

  const [newLessonProgress] = await db
    .insert(lessonProgress)
    .values({
      userId: newUser.id,
      lessonId: newLesson.id,
      isCompleted: true,
      completedAt: new Date(),
    })
    .returning();

  console.log(`✓ Lesson progress created: ${newLessonProgress.id}`);
  console.log(`  User ID: ${newLessonProgress.userId}`);
  console.log(`  Lesson ID: ${newLessonProgress.lessonId}\n`);

  // Step 5: Create other user-related data
  console.log('Step 5: Creating other user-related data...');

  // Candidate profile
  await db.insert(candidateProfiles).values({
    userId: newUser.id,
    phone: '555-0100',
    location: 'Test City',
    skills: ['test-skill'],
  });
  console.log('✓ Candidate profile created');

  // Order
  await db.insert(orders).values({
    userId: newUser.id,
    programId: newProgram.id,
    amount: '100',
    status: 'completed',
  });
  console.log('✓ Order created');

  // Activity log
  await db.insert(activityLogs).values({
    userId: newUser.id,
    action: 'TEST_ACTION',
    entityType: 'test',
    entityId: newUser.id,
  });
  console.log('✓ Activity log created\n');

  // Step 6: Verify data exists before deletion
  console.log('Step 6: Verifying data exists before deletion...');

  const userBefore = await db
    .select()
    .from(users)
    .where(eq(users.id, newUser.id));

  const enrollmentsBefore = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, newUser.id));

  const lessonProgressBefore = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, newUser.id));

  const candidateProfilesBefore = await db
    .select()
    .from(candidateProfiles)
    .where(eq(candidateProfiles.userId, newUser.id));

  const ordersBefore = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, newUser.id));

  const activityLogsBefore = await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, newUser.id));

  console.log(`✓ Users: ${userBefore.length} (expected: 1)`);
  console.log(`✓ Enrollments: ${enrollmentsBefore.length} (expected: 1)`);
  console.log(`✓ Lesson Progress: ${lessonProgressBefore.length} (expected: 1)`);
  console.log(`✓ Candidate Profiles: ${candidateProfilesBefore.length} (expected: 1)`);
  console.log(`✓ Orders: ${ordersBefore.length} (expected: 1)`);
  console.log(`✓ Activity Logs: ${activityLogsBefore.length} (expected: 1)\n`);

  // Step 7: Delete user (this should cascade)
  console.log('Step 7: Deleting user...');

  await db
    .delete(users)
    .where(eq(users.id, newUser.id));

  console.log('✓ User deleted\n');

  // Step 8: Verify cascade deletion
  console.log('Step 8: Verifying cascade deletion...');

  const userAfter = await db
    .select()
    .from(users)
    .where(eq(users.id, newUser.id));

  const enrollmentsAfter = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, newUser.id));

  const lessonProgressAfter = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, newUser.id));

  const candidateProfilesAfter = await db
    .select()
    .from(candidateProfiles)
    .where(eq(candidateProfiles.userId, newUser.id));

  const ordersAfter = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, newUser.id));

  const activityLogsAfter = await db
    .select()
    .from(activityLogs)
    .where(eq(activityLogs.userId, newUser.id));

  console.log(`✓ Users: ${userAfter.length} (expected: 0)`);
  console.log(`✓ Enrollments: ${enrollmentsAfter.length} (expected: 0)`);
  console.log(`✓ Lesson Progress: ${lessonProgressAfter.length} (expected: 0)`);
  console.log(`✓ Candidate Profiles: ${candidateProfilesAfter.length} (expected: 0)`);
  console.log(`✓ Orders: ${ordersAfter.length} (expected: 0)`);
  console.log(`✓ Activity Logs: ${activityLogsAfter.length} (expected: 0)\n`);

  // Step 9: Clean up test data
  console.log('Step 9: Cleaning up test data...');

  await db.delete(programs).where(eq(programs.id, newProgram.id));

  console.log('✓ Test program deleted\n');

  // Final verification
  console.log('=== FINAL VERIFICATION ===');

  const allChecksPass =
    userAfter.length === 0 &&
    enrollmentsAfter.length === 0 &&
    lessonProgressAfter.length === 0 &&
    candidateProfilesAfter.length === 0 &&
    ordersAfter.length === 0 &&
    activityLogsAfter.length === 0;

  if (allChecksPass) {
    console.log('✅ Feature #160: PASSING\n');
    console.log('All cascade deletions verified:');
    console.log('  - User deleted ✓');
    console.log('  - Enrollments cascade deleted ✓');
    console.log('  - Lesson progress cascade deleted ✓');
    console.log('  - Candidate profiles cascade deleted ✓');
    console.log('  - Orders cascade deleted ✓');
    console.log('  - Activity logs cascade deleted ✓');
  } else {
    console.log('❌ Feature #160: FAILING\n');
    console.log('Cascade deletion incomplete:');
    if (userAfter.length > 0) console.log('  - User still exists');
    if (enrollmentsAfter.length > 0) console.log('  - Enrollments not cascade deleted');
    if (lessonProgressAfter.length > 0) console.log('  - Lesson progress not cascade deleted');
    if (candidateProfilesAfter.length > 0) console.log('  - Candidate profiles not cascade deleted');
    if (ordersAfter.length > 0) console.log('  - Orders not cascade deleted');
    if (activityLogsAfter.length > 0) console.log('  - Activity logs not cascade deleted');
  }

  process.exit(allChecksPass ? 0 : 1);
}

verifyFeature160().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
