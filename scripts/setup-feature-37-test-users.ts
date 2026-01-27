/**
 * Setup test users for Feature #37
 * Creates two student users with profiles for testing
 */

import { db } from '../lib/db/drizzle';
import { users, candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_PREFIX = 'feature_37_test';
const studentAEmail = `${TEST_PREFIX}_student_a@example.com`;
const studentBEmail = `${TEST_PREFIX}_student_b@example.com`;

async function setup() {
  console.log('Setting up test users for Feature #37...');

  const bcrypt = await import('bcryptjs');

  // Check existing
  const existingA = await db.query.users.findFirst({
    where: eq(users.email, studentAEmail)
  });

  const existingB = await db.query.users.findFirst({
    where: eq(users.email, studentBEmail)
  });

  let studentA, studentB;

  if (existingA) {
    studentA = existingA;
    console.log(`✅ Student A already exists: ${studentA.id}`);
  } else {
    const [newA] = await db.insert(users).values({
      email: studentAEmail,
      passwordHash: await bcrypt.hash('Password123!', 10),
      name: 'Test Student A',
      role: 'student',
      emailVerified: new Date(), // Auto-verify
    }).returning();
    studentA = newA;
    console.log(`✅ Created Student A: ${studentA.id}`);

    await db.insert(candidateProfiles).values({
      userId: studentA.id,
      phone: '+1234567890',
      location: 'San Francisco, CA',
      employmentType: 'full_time',
      availabilityStatus: 'available',
      skills: ['JavaScript', 'React', 'Node.js'],
      about: 'I am Test Student A, a full-stack developer.',
      isStudent: true,
      isGraduate: false,
    });
    console.log('✅ Created profile for Student A');
  }

  if (existingB) {
    studentB = existingB;
    console.log(`✅ Student B already exists: ${studentB.id}`);
  } else {
    const [newB] = await db.insert(users).values({
      email: studentBEmail,
      passwordHash: await bcrypt.hash('Password123!', 10),
      name: 'Test Student B',
      role: 'student',
      emailVerified: new Date(), // Auto-verify
    }).returning();
    studentB = newB;
    console.log(`✅ Created Student B: ${studentB.id}`);

    await db.insert(candidateProfiles).values({
      userId: studentB.id,
      phone: '+0987654321',
      location: 'New York, NY',
      employmentType: 'contract',
      availabilityStatus: 'available',
      skills: ['Python', 'Django', 'PostgreSQL'],
      about: 'I am Test Student B, a backend engineer.',
      isStudent: true,
      isGraduate: true,
    });
    console.log('✅ Created profile for Student B');
  }

  console.log('\n============================================');
  console.log('TEST USERS CREATED');
  console.log('============================================');
  console.log(`Student A Email: ${studentAEmail}`);
  console.log(`Student A ID: ${studentA.id}`);
  console.log(`Student A Password: Password123!`);
  console.log('');
  console.log(`Student B Email: ${studentBEmail}`);
  console.log(`Student B ID: ${studentB.id}`);
  console.log(`Student B Password: Password123!`);
  console.log('============================================\n');
}

setup().catch(console.error);
