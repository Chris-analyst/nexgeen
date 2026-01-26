/**
 * Create test data for Feature #231 browser verification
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
  const today = new Date();

  console.log('\n' + '='.repeat(80));
  console.log('Creating test data for Feature #231 browser verification');
  console.log('='.repeat(80) + '\n');

  // Create test program
  const program = await db.insert(programs).values({
    id: crypto.randomUUID(),
    title: `Browser Test Program 231`,
    description: 'Test program for certificate date browser verification',
    thumbnailUrl: '/test-thumbnail.jpg',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
    whatsIncluded: ['Test course'],
  }).returning();

  const programId = program[0].id;
  console.log(`✓ Created program: ${program[0].title}`);

  // Create course with 2 lessons
  const course = await db.insert(courses).values({
    id: crypto.randomUUID(),
    programId: programId,
    title: 'Quick Test Course',
    description: 'Quick test course',
    durationMinutes: 40,
    orderIndex: 0,
  }).returning();

  const courseId = course[0].id;

  const lessonsCreated = [];
  for (let i = 1; i <= 2; i++) {
    const lesson = await db.insert(lessons).values({
      id: crypto.randomUUID(),
      courseId: courseId,
      title: `Lesson ${i}`,
      content: `Content for lesson ${i}`,
      durationMinutes: 20,
      orderIndex: i - 1,
    }).returning();
    lessonsCreated.push(lesson[0]);
  }
  console.log(`✓ Created 2 lessons`);

  // Create test student
  const student = await db.insert(users).values({
    id: crypto.randomUUID(),
    email: `browser231test${timestamp}@nexgeen.test`,
    passwordHash: await hashPassword('Test123'),
    name: 'Browser Test User',
    role: 'student',
    emailVerified: true,
  }).returning();

  const studentId = student[0].id;
  console.log(`✓ Created student: ${student[0].email}`);
  console.log(`  Password: Test123`);

  // Enroll student
  const enrollment = await db.insert(enrollments).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    status: 'completed',
    progressPercentage: 100,
    enrolledAt: today,
    completedAt: today,
  }).returning();

  const enrollmentId = enrollment[0].id;
  console.log(`✓ Created enrollment (completed)`);

  // Mark all lessons as completed
  for (const lesson of lessonsCreated) {
    await db.insert(lessonProgress).values({
      id: crypto.randomUUID(),
      userId: studentId,
      lessonId: lesson.id,
      isCompleted: true,
      completedAt: today,
    });
  }
  console.log(`✓ Marked all lessons as completed`);

  // Create certificate with issuedAt = completedAt (TODAY)
  const certificate = await db.insert(certificates).values({
    id: crypto.randomUUID(),
    userId: studentId,
    programId: programId,
    certificateUrl: `/certificates/${studentId}/${programId}.pdf`,
    issuedAt: today, // This should match enrollment.completedAt
  }).returning();

  console.log(`✓ Created certificate`);
  console.log(`  issuedAt: ${certificate[0].issuedAt.toISOString()}`);
  console.log(`  completedAt: ${today.toISOString()}`);

  console.log('\n' + '='.repeat(80));
  console.log('✅ Test data created successfully!');
  console.log('='.repeat(80));
  console.log('\n📋 Login credentials:');
  console.log(`   Email:    ${student[0].email}`);
  console.log(`   Password: Test123`);
  console.log('\n🔍 What to verify:');
  console.log(`   1. Login and go to dashboard`);
  console.log(`   2. Click "Certificates" tab`);
  console.log(`   3. Check that "Issued on" shows today's date: ${today.toISOString().split('T')[0]}`);
  console.log(`   4. Verify the date matches completion date, not certificate creation time`);
  console.log('\n💻 Cleanup:');
  console.log(`   npx tsx cleanup-feature-231.ts`);
  console.log('\n' + '='.repeat(80) + '\n');
}

createTestData().catch(console.error);
