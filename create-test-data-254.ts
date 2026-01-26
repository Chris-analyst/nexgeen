import { db } from './lib/db/drizzle';
import { users, programs, enrollments, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestData() {
  // Create test students
  const bcrypt = await import('bcryptjs');

  const student1 = await db.insert(users).values({
    email: 'student-254-1@example.com',
    passwordHash: await bcrypt.hash('Student123!', 10),
    name: 'Alice Johnson',
    role: 'student',
    emailVerified: true,
  }).returning();

  const student2 = await db.insert(users).values({
    email: 'student-254-2@example.com',
    passwordHash: await bcrypt.hash('Student123!', 10),
    name: 'Bob Smith',
    role: 'student',
    emailVerified: true,
  }).returning();

  const student3 = await db.insert(users).values({
    email: 'student-254-3@example.com',
    passwordHash: await bcrypt.hash('Student123!', 10),
    name: 'Charlie Davis',
    role: 'student',
    emailVerified: true,
  }).returning();

  const student4 = await db.insert(users).values({
    email: 'student-254-4@example.com',
    passwordHash: await bcrypt.hash('Student123!', 10),
    name: 'Diana Martinez',
    role: 'student',
    emailVerified: true,
  }).returning();

  // Create test programs
  const program1 = await db.insert(programs).values({
    title: 'Web Development Bootcamp - Feature 254 Test',
    description: 'Full-stack web development program',
    selfPacedPrice: 199.99,
    instructorLedPrice: 499.99,
    type: 'both',
    isPublished: true,
    isFeatured: false,
  }).returning();

  const program2 = await db.insert(programs).values({
    title: 'Data Science Fundamentals - Feature 254 Test',
    description: 'Introduction to data science',
    selfPacedPrice: 299.99,
    instructorLedPrice: 699.99,
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
  }).returning();

  // Create enrollments with different statuses and progress
  await db.insert(enrollments).values({
    userId: student1[0].id,
    programId: program1[0].id,
    status: 'active',
    progressPercentage: 45,
    enrolledAt: new Date('2024-01-15'),
  });

  await db.insert(enrollments).values({
    userId: student1[0].id,
    programId: program2[0].id,
    status: 'completed',
    progressPercentage: 100,
    enrolledAt: new Date('2023-11-01'),
    completedAt: new Date('2024-01-10'),
  });

  await db.insert(enrollments).values({
    userId: student2[0].id,
    programId: program1[0].id,
    status: 'active',
    progressPercentage: 75,
    enrolledAt: new Date('2024-02-01'),
  });

  await db.insert(enrollments).values({
    userId: student3[0].id,
    programId: program1[0].id,
    status: 'completed',
    progressPercentage: 100,
    enrolledAt: new Date('2023-12-01'),
    completedAt: new Date('2024-02-15'),
  });

  await db.insert(enrollments).values({
    userId: student4[0].id,
    programId: program2[0].id,
    status: 'active',
    progressPercentage: 20,
    enrolledAt: new Date('2024-03-01'),
  });

  console.log('Test data created successfully!');
  console.log('Students:', 4);
  console.log('Programs:', 2);
  console.log('Enrollments:', 5);
  process.exit(0);
}

createTestData().catch(console.error);
