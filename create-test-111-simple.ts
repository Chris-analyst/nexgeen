import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons, enrollments, lessonProgress } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

async function main() {
  const testUserId = randomUUID();
  const testEmail = `feature111-${Date.now()}@example.com`;
  const programId = randomUUID();
  const courseId = randomUUID();

  // User
  await db.insert(users).values({
    id: testUserId,
    email: testEmail,
    passwordHash: 'testhash123',
    name: 'Feature 111 Test User',
    role: 'student',
    emailVerified: true,
  });

  // Program
  await db.insert(programs).values({
    id: programId,
    title: 'Feature 111 Test Program',
    description: 'Test',
    selfPacedPrice: '100',
    type: 'self_paced',
    isPublished: true,
  });

  // Course
  await db.insert(courses).values({
    id: courseId,
    programId,
    title: 'Feature 111 Test Course',
    description: 'Test',
    durationMinutes: 600,
  });

  // 10 Lessons
  const lessonIds = [];
  for (let i = 1; i <= 10; i++) {
    const id = randomUUID();
    lessonIds.push(id);
    await db.insert(lessons).values({
      id,
      courseId,
      title: `Lesson ${i}`,
      content: `Content ${i}`,
      durationMinutes: 60,
      orderIndex: i - 1,
    });
  }

  // Enrollment
  await db.insert(enrollments).values({
    id: randomUUID(),
    userId: testUserId,
    programId,
    status: 'active',
  });

  // Complete 3 lessons (30%)
  for (let i = 0; i < 3; i++) {
    await db.insert(lessonProgress).values({
      id: randomUUID(),
      userId: testUserId,
      lessonId: lessonIds[i],
      isCompleted: true,
      completedAt: new Date(),
    });
  }

  console.log('EMAIL:', testEmail);
  console.log('PASSWORD: testpass123');
  console.log('LESSON URL: http://localhost:3000/lessons/' + lessonIds[0]);
}

main();
