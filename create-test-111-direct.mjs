/**
 * Quick test data creation for Feature #111
 */

const { createClient } = require('@supabase/supabase-js');
const { randomUUID } = require('crypto');

// Use drizzle directly
const { drizzle } = require('drizzle-orm/postgres-js');
const postgres = require('postgres');

const sql = postgres(process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nexgeen');
const db = drizzle(sql);

async function createTestData() {
  const testUserId = randomUUID();
  const testEmail = `feature111-${Date.now()}@example.com`;
  const programId = randomUUID();
  const courseId = randomUUID();
  const enrollmentId = randomUUID();

  console.log('Creating test data...');

  // Create user
  await sql`
    INSERT INTO users (id, email, password_hash, name, role, email_verified)
    VALUES (${testUserId}, ${testEmail}, 'testhash123', 'Feature 111 Test User', 'student', true)
  `;

  // Create program
  await sql`
    INSERT INTO programs (id, title, description, self_paced_price, instructor_led_price, type, is_published)
    VALUES (${programId}, 'Feature 111 Test Program', 'Test program', 100, 200, 'self_paced', true)
  `;

  // Create course
  await sql`
    INSERT INTO courses (id, program_id, title, description, duration_minutes, order_index)
    VALUES (${courseId}, ${programId}, 'Feature 111 Test Course', 'Test course', 600, 0)
  `;

  // Create 10 lessons
  const lessonIds = [];
  for (let i = 1; i <= 10; i++) {
    const lessonId = randomUUID();
    lessonIds.push(lessonId);
    await sql`
      INSERT INTO lessons (id, course_id, title, content, duration_minutes, order_index)
      VALUES (${lessonId}, ${courseId}, ${`Lesson ${i}`}, ${`Content for lesson ${i}`}, 60, ${i - 1})
    `;
  }

  // Enroll user
  await sql`
    INSERT INTO enrollments (id, user_id, program_id, status, progress_percentage)
    VALUES (${enrollmentId}, ${testUserId}, ${programId}, 'active', 0)
  `;

  // Mark 3 lessons as complete (30%)
  for (let i = 0; i < 3; i++) {
    await sql`
      INSERT INTO lesson_progress (id, user_id, lesson_id, is_completed, completed_at)
      VALUES (${randomUUID()}, ${testUserId}, ${lessonIds[i]}, true, NOW())
    `;
  }

  console.log('\n=== Test Data Created ===');
  console.log('Email:', testEmail);
  console.log('Password: testpass123');
  console.log('Course ID:', courseId);
  console.log('Program ID:', programId);
  console.log('Lessons: 10 total, 3 completed (30%)');
  console.log('\nLesson IDs for reference:');
  lessonIds.forEach((id, i) => console.log(`  Lesson ${i + 1}: http://localhost:3000/lessons/${id}`));
  console.log('\nNavigate to any lesson to see the progress bar at 30%');

  await sql.end();
}

createTestData().catch(console.error);
