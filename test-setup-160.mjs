import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './lib/db/schema/index.js';
import { randomUUID } from 'crypto';

const client = createClient({ url: process.env.DATABASE_URL || 'file:local.db' });
const db = drizzle(client, { schema });

const { users, programs, courses, lessons, enrollments, lessonProgress } = schema;

async function createTestData() {
  const userId = randomUUID();
  const programId = randomUUID();
  const courseId = randomUUID();
  const lessonId = randomUUID();
  const timestamp = Date.now();

  // Create user
  await db.insert(users).values({
    id: userId,
    email: `test-160-regression-${timestamp}@example.com`,
    passwordHash: '$2a$10$K8ZjZXZxZXZxZXZxZXZxZXOKK8ZjZXZxZXZxZXZxZXZxZXZxZXZxZXZ', // dummy hash
    firstName: 'Test',
    lastName: 'User 160',
    role: 'student',
  });

  // Create program
  await db.insert(programs).values({
    id: programId,
    title: 'Test Program 160 Regression',
    description: 'Test program for regression',
    type: 'self-paced',
    price: 100,
  });

  // Create course
  await db.insert(courses).values({
    id: courseId,
    programId: programId,
    title: 'Test Course 160',
    description: 'Test course',
    orderIndex: 0,
  });

  // Create lesson
  await db.insert(lessons).values({
    id: lessonId,
    courseId: courseId,
    title: 'Test Lesson 160',
    content: 'Test content',
    orderIndex: 0,
  });

  // Create enrollment
  await db.insert(enrollments).values({
    id: randomUUID(),
    userId: userId,
    programId: programId,
    status: 'active',
  });

  // Create lesson progress
  await db.insert(lessonProgress).values({
    id: randomUUID(),
    userId: userId,
    lessonId: lessonId,
    completed: false,
  });

  console.log(JSON.stringify({
    success: true,
    userId,
    email: `test-160-regression-${timestamp}@example.com`,
    programId,
    enrollmentCount: 1,
    progressCount: 1,
  }, null, 2));
}

createTestData().catch(console.error);
