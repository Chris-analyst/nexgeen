/**
 * Feature #160: Enrollment cleanup on user deletion
 * Direct SQL approach to avoid dependency issues
 */

import { config } from 'dotenv';
import postgres from 'postgres';
import bcrypt from 'bcryptjs';

config();

const sql = postgres(process.env.POSTGRES_URL!);

async function createTestUserWithEnrollments() {
  console.log('=== Feature #160: Testing enrollment cleanup on user deletion ===\n');

  const timestamp = Date.now();
  const email = `test-160-${timestamp}@example.com`;
  const password = 'TestPassword123!';
  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = `user-test-160-${timestamp}`;

  console.log('Step 1: Creating test user with enrollments...');

  try {
    // Create user
    await sql`
      INSERT INTO users (id, email, password, name, role, created_at, updated_at)
      VALUES (${userId}, ${email}, ${hashedPassword}, ${'Test User 160'}, ${'student'}, NOW(), NOW())
    `;
    console.log(`✓ User created: ${userId}`);

    // Create programs
    const program1Id = `prog-160-a-${timestamp}`;
    const program2Id = `prog-160-b-${timestamp}`;

    await sql`
      INSERT INTO programs (id, title, description, category, level, price, duration, published, created_at, updated_at)
      VALUES
        (${program1Id}, ${'Test Program 160-A'}, ${'Program for testing enrollment cleanup'}, ${'Technology'}, ${'Beginner'}, 100, 10, true, NOW(), NOW()),
        (${program2Id}, ${'Test Program 160-B'}, ${'Second program for testing'}, ${'Business'}, ${'Advanced'}, 200, 20, true, NOW(), NOW())
    `;
    console.log(`✓ Programs created: ${program1Id}, ${program2Id}`);

    // Create courses
    const course1Id = `course-160-a-${timestamp}`;
    const course2Id = `course-160-b-${timestamp}`;

    await sql`
      INSERT INTO courses (id, program_id, title, description, "order", created_at, updated_at)
      VALUES
        (${course1Id}, ${program1Id}, ${'Course 160-A'}, ${'First course'}, 1, NOW(), NOW()),
        (${course2Id}, ${program2Id}, ${'Course 160-B'}, ${'Second course'}, 1, NOW(), NOW())
    `;
    console.log(`✓ Courses created: ${course1Id}, ${course2Id}`);

    // Create lessons
    const lesson1Id = `lesson-160-a-${timestamp}`;
    const lesson2Id = `lesson-160-b-${timestamp}`;

    await sql`
      INSERT INTO lessons (id, course_id, title, content, "order", created_at, updated_at)
      VALUES
        (${lesson1Id}, ${course1Id}, ${'Lesson 160-A'}, ${'Content for lesson A'}, 1, NOW(), NOW()),
        (${lesson2Id}, ${course2Id}, ${'Lesson 160-B'}, ${'Content for lesson B'}, 1, NOW(), NOW())
    `;
    console.log(`✓ Lessons created: ${lesson1Id}, ${lesson2Id}`);

    // Create enrollments
    await sql`
      INSERT INTO enrollments (id, user_id, program_id, status, enrolled_at, updated_at)
      VALUES
        (gen_random_uuid(), ${userId}, ${program1Id}, ${'active'}, NOW(), NOW()),
        (gen_random_uuid(), ${userId}, ${program2Id}, ${'active'}, NOW(), NOW())
    `;
    console.log(`✓ Created 2 enrollments for user ${userId}`);

    // Create lesson progress records
    await sql`
      INSERT INTO lesson_progress (id, user_id, lesson_id, completed, completed_at, created_at, updated_at)
      VALUES
        (gen_random_uuid(), ${userId}, ${lesson1Id}, true, NOW(), NOW(), NOW()),
        (gen_random_uuid(), ${userId}, ${lesson2Id}, false, NULL, NOW(), NOW())
    `;
    console.log(`✓ Created 2 lesson progress records for user ${userId}`);

    // Verify data exists before deletion
    const enrollmentsBefore = await sql`SELECT COUNT(*) FROM enrollments WHERE user_id = ${userId}`;
    const progressBefore = await sql`SELECT COUNT(*) FROM lesson_progress WHERE user_id = ${userId}`;

    console.log(`\n✓ BEFORE DELETION:`);
    console.log(`  - Enrollments: ${enrollmentsBefore[0].count}`);
    console.log(`  - Lesson progress records: ${progressBefore[0].count}`);

    console.log('\n=== READY FOR BROWSER TESTING ===');
    console.log(`Test credentials:`);
    console.log(`  Email: ${email}`);
    console.log(`  Password: ${password}`);
    console.log(`  User ID: ${userId}`);
    console.log('\nPlease use browser to:');
    console.log('1. Sign in with these credentials');
    console.log('2. Navigate to profile/settings');
    console.log('3. Delete account');
    console.log('4. Confirm deletion');
    console.log('\nAfter deletion, run: tsx check-feature-160-cleanup.ts verify ' + userId + '\n');

    return {
      email,
      password,
      userId,
      programIds: [program1Id, program2Id],
    };

  } catch (error: any) {
    console.error('Error creating test data:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    throw error;
  }
}

async function verifyCleanup(userId: string) {
  console.log('\n=== VERIFYING CLEANUP ===\n');

  try {
    // Check if user was deleted
    const users = await sql`SELECT * FROM users WHERE id = ${userId}`;
    console.log(`User exists: ${users.length > 0 ? 'YES ❌ (should be deleted)' : 'NO ✅'}`);

    // Check enrollments
    const enrollments = await sql`SELECT COUNT(*) FROM enrollments WHERE user_id = ${userId}`;
    const enrollmentCount = parseInt(enrollments[0].count);
    console.log(`Enrollments remaining: ${enrollmentCount} ${enrollmentCount === 0 ? '✅' : '❌'}`);

    // Check lesson progress
    const progress = await sql`SELECT COUNT(*) FROM lesson_progress WHERE user_id = ${userId}`;
    const progressCount = parseInt(progress[0].count);
    console.log(`Lesson progress records remaining: ${progressCount} ${progressCount === 0 ? '✅' : '❌'}`);

    const success = users.length === 0 && enrollmentCount === 0 && progressCount === 0;

    console.log(`\n${success ? '✅ CLEANUP SUCCESSFUL' : '❌ CLEANUP FAILED'}\n`);

    return success;

  } catch (error: any) {
    console.error('Error verifying cleanup:', error.message);
    return false;
  }
}

// Run based on command line argument
const args = process.argv.slice(2);
const command = args[0];

if (command === 'create') {
  createTestUserWithEnrollments()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
} else if (command === 'verify') {
  const userId = args[1];
  if (!userId) {
    console.error('Please provide userId as argument');
    process.exit(1);
  }
  verifyCleanup(userId)
    .then((success) => process.exit(success ? 0 : 1))
    .catch(() => process.exit(1));
} else {
  console.log('Usage: tsx check-feature-160-cleanup.ts [create|verify] [userId]');
  process.exit(1);
}
