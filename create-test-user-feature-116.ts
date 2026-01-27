import { db } from './lib/db/drizzle';
import { users, enrollments, programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

async function createTestUser() {
  const email = 'feature116-test@example.com';
  const password = 'testpass123';
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const userId = randomUUID();
  await db.insert(users).values({
    id: userId,
    email,
    passwordHash: hashedPassword,
    name: 'Feature 116 Test User',
    role: 'student',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  console.log('Created user:', email);
  console.log('Password:', password);
  console.log('User ID:', userId);

  // Use existing program and lessons from testuser11
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  // Create enrollment
  const enrollmentId = randomUUID();
  await db.insert(enrollments).values({
    id: enrollmentId,
    userId,
    programId,
    status: 'active',
    progressPercentage: 0,
    enrolledAt: new Date()
  });

  console.log('Created enrollment for program:', programId);
  console.log('\nYou can now login with:', email, '/', password);

  process.exit(0);
}

createTestUser().catch(console.error);
