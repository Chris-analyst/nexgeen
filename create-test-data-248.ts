import { db } from './lib/db/drizzle';
import { users, enrollments, programs, courses, lessons, lessonProgress } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestData248() {
  console.log('Creating test data for Feature #248: Export students report');

  const testStudents = [
    { email: 'test-248-student1@example.com', name: 'Test Student 248-1', progress: 25 },
    { email: 'test-248-student2@example.com', name: 'Test Student 248-2', progress: 50 },
    { email: 'test-248-student3@example.com', name: 'Test Student 248-3', progress: 75 },
    { email: 'test-248-student4@example.com', name: 'Test Student 248-4', progress: 100 },
  ];

  // Check if test program exists
  const existingPrograms = await db.select().from(programs).where(eq(programs.title, 'Test Program 248'));
  let testProgram = existingPrograms[0];

  if (!testProgram) {
    console.log('Creating test program...');
    [testProgram] = await db.insert(programs).values({
      title: 'Test Program 248',
      description: 'Test program for Feature #248',
      selfPacedPrice: '100',
      instructorLedPrice: '200',
      type: 'self_paced',
      isPublished: true,
    }).returning();
    console.log('Created test program:', testProgram.id);

    // Create course
    const [testCourse] = await db.insert(courses).values({
      programId: testProgram.id,
      title: 'Test Course 248',
      description: 'Test course',
      durationMinutes: 60,
      orderIndex: 0,
    }).returning();

    // Create lessons
    const [lesson1] = await db.insert(lessons).values({
      courseId: testCourse.id,
      title: 'Lesson 1',
      content: 'Content 1',
      durationMinutes: 30,
      orderIndex: 0,
    }).returning();

    const [lesson2] = await db.insert(lessons).values({
      courseId: testCourse.id,
      title: 'Lesson 2',
      content: 'Content 2',
      durationMinutes: 30,
      orderIndex: 1,
    }).returning();
  }

  for (const studentData of testStudents) {
    // Check if student already exists
    const existingUsers = await db.select().from(users).where(eq(users.email, studentData.email));
    if (existingUsers.length > 0) {
      console.log(`Student ${studentData.email} already exists, skipping...`);
      continue;
    }

    // Create student
    const passwordHash = await bcrypt.hash('password123', 10);
    const [student] = await db.insert(users).values({
      email: studentData.email,
      name: studentData.name,
      passwordHash,
      role: 'student',
    }).returning();
    console.log('Created student:', student.id);

    // Enroll in test program
    const [enrollment] = await db.insert(enrollments).values({
      userId: student.id,
      programId: testProgram.id,
      status: studentData.progress === 100 ? 'completed' : 'active',
      progressPercentage: studentData.progress,
      completedAt: studentData.progress === 100 ? new Date() : null,
    }).returning();

    // Add lesson progress based on overall progress
    const courseLessons = await db.select().from(lessons)
      .innerJoin(courses, eq(lessons.courseId, courses.id))
      .where(eq(courses.programId, testProgram.id));

    const completedLessons = Math.ceil((studentData.progress / 100) * courseLessons.length);

    for (let i = 0; i < courseLessons.length; i++) {
      if (i < completedLessons) {
        await db.insert(lessonProgress).values({
          userId: student.id,
          lessonId: courseLessons[i].lessons.id,
          isCompleted: true,
          completedAt: new Date(),
        }).onConflictDoNothing();
      }
    }

    console.log(`Enrolled ${student.email} with ${studentData.progress}% progress`);
  }

  console.log('Test data creation complete!');
  process.exit(0);
}

createTestData248().catch(console.error);
