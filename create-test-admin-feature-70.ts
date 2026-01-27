import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestAdminForFeature70() {
  const timestamp = Date.now();
  const email = `feature70-regression-${timestamp}@test.com`;
  const password = await hash('Test1234!', 10);

  // Create admin user
  const admin = await db.insert(users).values({
    email,
    name: 'Feature 70 Regression Test Admin',
    passwordHash: password,
    role: 'admin',
  }).returning();

  console.log('Created admin:', admin[0].id);
  console.log('Email:', email);
  console.log('Password: Test1234!');
  return admin[0];
}

async function createTestData() {
  // Check if we already have test data with courses/lessons
  const existingPrograms = await db.select().from(programs).limit(1);
  if (existingPrograms.length > 0) {
    console.log('Test programs already exist');
    return;
  }

  // Create a test program with multiple courses
  const program = await db.insert(programs).values({
    title: 'Feature 70 Test Program',
    slug: 'feature-70-test-program',
    description: 'Test program for course ordering',
    duration: '8 weeks',
    difficulty: 'beginner',
    price: 49900,
    instructor: 'Test Instructor',
    isPublished: true,
  }).returning();

  console.log('Created program:', program[0].id);

  // Create multiple courses with order_index
  const course1 = await db.insert(courses).values({
    programId: program[0].id,
    title: 'Course 1 - Introduction',
    description: 'First course',
    orderIndex: 0,
  }).returning();

  const course2 = await db.insert(courses).values({
    programId: program[0].id,
    title: 'Course 2 - Basics',
    description: 'Second course',
    orderIndex: 1,
  }).returning();

  const course3 = await db.insert(courses).values({
    programId: program[0].id,
    title: 'Course 3 - Advanced',
    description: 'Third course',
    orderIndex: 2,
  }).returning();

  console.log('Created 3 courses with order indices:', course1[0].id, course2[0].id, course3[0].id);

  // Create lessons for course 1
  await db.insert(lessons).values({
    courseId: course1[0].id,
    title: 'Lesson 1.1',
    content: 'Content for lesson 1.1',
    orderIndex: 0,
  });

  await db.insert(lessons).values({
    courseId: course1[0].id,
    title: 'Lesson 1.2',
    content: 'Content for lesson 1.2',
    orderIndex: 1,
  });

  console.log('Created test data for program, courses, and lessons');
}

async function main() {
  await createTestAdminForFeature70();
  await createTestData();
  process.exit(0);
}

main().catch(console.error);
