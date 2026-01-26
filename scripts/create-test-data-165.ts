/**
 * Create test data for Feature #165 UI verification
 * Creates a program, user, enrollment, and certificate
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

async function createTestData() {
  const timestamp = Date.now();

  // Create test admin
  const admin = await db.insert(users).values({
    id: crypto.randomUUID(),
    email: `cert-admin-165@nexgeen.test`,
    passwordHash: await hashPassword('Admin123'),
    name: 'Certificate Test Admin 165',
    role: 'admin',
    emailVerified: true,
  }).returning();

  console.log(`✓ Created admin: ${admin[0].email}`);
  console.log(`  Password: Admin123`);

  // Create test program
  const program = await db.insert(programs).values({
    id: crypto.randomUUID(),
    title: `CERT_TEST_165 - Program ${timestamp}`,
    description: 'Test program for certificate cascade deletion verification',
    thumbnailUrl: '/test-thumbnail.jpg',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
    whatsIncluded: ['Test course'],
  }).returning();

  const programId = program[0].id;
  console.log(`\n✓ Created program: ${programId}`);
  console.log(`  Title: ${program[0].title}`);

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
  console.log(`\n✓ Created course: ${courseId}`);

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
    console.log(`✓ Created lesson ${i}: ${lesson[0].id}`);
  }

  // Create test student
  const student = await db.insert(users).values({
    id: crypto.randomUUID(),
    email: `cert-student-165-${timestamp}@nexgeen.test`,
    passwordHash: await hashPassword('Student123'),
    name: 'Certificate Test Student 165',
    role: 'student',
    emailVerified: true,
  }).returning();

  const studentId = student[0].id;
  console.log(`\n✓ Created student: ${student[0].email}`);
  console.log(`  Password: Student123`);

  // Enroll student
  const enrollment = await db.insert(enrollments).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    status: 'active',
    progressPercentage: 0,
  }).returning();

  console.log(`\n✓ Created enrollment: ${enrollment[0].id}`);

  // Mark lessons complete
  for (const lesson of lessonsCreated) {
    await db.insert(lessonProgress).values({
      id: crypto.randomUUID(),
      userId: studentId,
      lessonId: lesson.id,
      isCompleted: true,
      completedAt: new Date(),
    }).onConflictDoNothing();
  }

  // Update enrollment
  await db.update(enrollments)
    .set({
      progressPercentage: 100,
      status: 'completed',
      completedAt: new Date(),
    })
    .where(eq(enrollments.id, enrollment[0].id));

  console.log(`✓ Marked all lessons complete`);

  // Issue certificate
  const certificate = await db.insert(certificates).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    certificateUrl: `/certificates/${studentId}/${programId}.pdf`,
    issuedAt: new Date(),
  }).returning();

  console.log(`\n✓ Issued certificate: ${certificate[0].id}`);
  console.log(`\n=== TEST DATA READY ===`);
  console.log(`\nAdmin credentials:`);
  console.log(`  Email: ${admin[0].email}`);
  console.log(`  Password: Admin123`);
  console.log(`\nStudent credentials:`);
  console.log(`  Email: ${student[0].email}`);
  console.log(`  Password: Student123`);
  console.log(`\nProgram ID: ${programId}`);
  console.log(`Certificate ID: ${certificate[0].id}`);
}

createTestData().catch(console.error);
