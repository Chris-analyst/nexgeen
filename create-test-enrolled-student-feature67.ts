/**
 * Create a test student with enrollment for Feature #67 regression testing
 * Testing: Lesson progress saves correctly
 */

import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons, enrollments, lessonProgress } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestStudentWithEnrollment() {
  const email = 'feature67-test@example.com';
  const password = 'TestPass123';

  // Check if user already exists
  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email)
  });

  let userId;
  if (existingUser) {
    console.log('✅ Test user already exists:', email);
    userId = existingUser.id;
  } else {
    // Create new student user
    const hashedPassword = await hash(password, 10);
    const newUser = await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      name: 'Feature 67 Test Student',
      role: 'student'
    }).returning();
    userId = newUser[0].id;
    console.log('✅ Created test student:', email);
  }

  // Find or create a test program
  const testPrograms = await db.select().from(programs).where(eq(programs.title, 'Feature 67 Test Program'));

  let programId;
  if (testPrograms.length > 0) {
    programId = testPrograms[0].id;
    console.log('✅ Test program already exists');
  } else {
    const newProgram = await db.insert(programs).values({
      title: 'Feature 67 Test Program',
      description: 'Test program for lesson progress feature',
      price: 99.99,
      instructorId: userId
    }).returning();
    programId = newProgram[0].id;
    console.log('✅ Created test program');
  }

  // Find or create a test course
  const testCourses = await db.select().from(courses).where(eq(courses.title, 'Feature 67 Test Course'));

  let courseId;
  if (testCourses.length > 0) {
    courseId = testCourses[0].id;
    console.log('✅ Test course already exists');
  } else {
    const newCourse = await db.insert(courses).values({
      title: 'Feature 67 Test Course',
      description: 'Test course for lesson progress feature',
      programId: programId,
      orderIndex: 1
    }).returning();
    courseId = newCourse[0].id;
    console.log('✅ Created test course');
  }

  // Find or create test lessons
  const testLessons = await db.select().from(lessons).where(eq(lessons.title, 'Feature 67 Test Lesson'));

  let lessonId;
  if (testLessons.length > 0) {
    lessonId = testLessons[0].id;
    console.log('✅ Test lesson already exists');
  } else {
    const newLesson = await db.insert(lessons).values({
      title: 'Feature 67 Test Lesson',
      content: 'This is a test lesson for Feature #67 regression testing',
      courseId: courseId,
      orderIndex: 1,
      duration: 10,
      contentType: 'video'
    }).returning();
    lessonId = newLesson[0].id;
    console.log('✅ Created test lesson');
  }

  // Check if enrollment exists
  const existingEnrollments = await db.select()
    .from(enrollments)
    .where(eq(enrollments.userId, userId));

  const existingEnrollment = existingEnrollments.find(e => e.programId === programId);

  if (existingEnrollment) {
    console.log('✅ Enrollment already exists');
  } else {
    await db.insert(enrollments).values({
      userId: userId,
      programId: programId,
      status: 'active',
      enrollmentDate: new Date()
    });
    console.log('✅ Created enrollment');
  }

  console.log('\n=== TEST STUDENT READY ===');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', userId);
  console.log('Program ID:', programId);
  console.log('Course ID:', courseId);
  console.log('Lesson ID:', lessonId);
  console.log('\nLogin at: http://localhost:3000/sign-in');
  console.log('Then navigate to course: http://localhost:3000/courses/' + courseId);
}

createTestStudentWithEnrollment().catch(console.error);
