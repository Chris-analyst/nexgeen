#!/bin/bash
# Simple script to create test data for feature 111
# Using direct SQL via node

cat > /tmp/create-test-111.js << 'EOF'
const { Client } = require('pg');
const { randomUUID } = require('crypto');

const client = new Client({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nexgeen'
});

async function main() {
  await client.connect();

  const testUserId = randomUUID();
  const testEmail = `feature111-${Date.now()}@example.com`;
  const programId = randomUUID();
  const courseId = randomUUID();

  // Create user
  await client.query(`
    INSERT INTO users (id, email, password_hash, name, role, email_verified)
    VALUES ($1, $2, 'testhash123', 'Feature 111 Test User', 'student', true)
  `, [testUserId, testEmail]);

  // Create program
  await client.query(`
    INSERT INTO programs (id, title, description, self_paced_price, instructor_led_price, type, is_published)
    VALUES ($1, 'Feature 111 Test Program', 'Test program', 100, 200, 'self_paced', true)
  `, [programId]);

  // Create course
  await client.query(`
    INSERT INTO courses (id, program_id, title, description, duration_minutes, order_index)
    VALUES ($1, $2, 'Feature 111 Test Course', 'Test course', 600, 0)
  `, [courseId, programId]);

  // Create 10 lessons
  const lessonIds = [];
  for (let i = 1; i <= 10; i++) {
    const lessonId = randomUUID();
    lessonIds.push(lessonId);
    await client.query(`
      INSERT INTO lessons (id, course_id, title, content, duration_minutes, order_index)
      VALUES ($1, $2, $3, $4, 60, $5)
    `, [lessonId, courseId, `Lesson ${i}`, `Content for lesson ${i}`, i - 1]);
  }

  // Enroll user
  await client.query(`
    INSERT INTO enrollments (id, user_id, program_id, status, progress_percentage)
    VALUES ($1, $2, $3, 'active', 0)
  `, [randomUUID(), testUserId, programId]);

  // Mark 3 lessons as complete (30%)
  for (let i = 0; i < 3; i++) {
    await client.query(`
      INSERT INTO lesson_progress (id, user_id, lesson_id, is_completed, completed_at)
      VALUES ($1, $2, $3, true, NOW())
    `, [randomUUID(), testUserId, lessonIds[i]]);
  }

  console.log('=== Test Data Created ===');
  console.log('Email:', testEmail);
  console.log('Password: testpass123');
  console.log('Course ID:', courseId);
  console.log('Lessons: 10 total, 3 completed (30%)');
  console.log('\nYou can now login and navigate to any lesson to see the progress bar.');

  await client.end();
}

main().catch(console.error);
EOF

node /tmp/create-test-111.js
