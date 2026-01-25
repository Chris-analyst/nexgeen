import { db } from './lib/db/drizzle.js';
import { programs, courses, lessons, users } from './lib/db/schema.js';
import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';

const programId = randomUUID();
await db.insert(programs).values({
  id: programId,
  title: 'Full-Stack Web Dev - FEATURE_142',
  description: 'Test program for direct lesson access feature',
  selfPacedPrice: '199.99',
  instructorLedPrice: '499.99',
  type: 'self_paced',
  isPublished: true,
});
console.log('PROGRAM_ID:', programId);

const courseId = randomUUID();
await db.insert(courses).values({
  id: courseId,
  programId: programId,
  title: 'React Fundamentals',
  description: 'Learn React basics',
  durationMinutes: 120,
  orderIndex: 1,
});
console.log('COURSE_ID:', courseId);

const lessonId = randomUUID();
await db.insert(lessons).values({
  id: lessonId,
  courseId: courseId,
  title: 'First React Component',
  content: 'Learn to build your first component',
  videoUrl: 'https://youtube.com/watch?v=test',
  durationMinutes: 15,
  orderIndex: 1,
});
console.log('LESSON_ID:', lessonId);

const userId = randomUUID();
const hash = await bcrypt.hash('password123', 10);
await db.insert(users).values({
  id: userId,
  name: 'Test User 142',
  email: 'test142@example.com',
  passwordHash: hash,
  role: 'student',
  emailVerified: true,
});
console.log('USER_ID:', userId);
console.log('EMAIL: test142@example.com');
console.log('PASSWORD: password123');
