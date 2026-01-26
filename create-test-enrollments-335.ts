import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { v4 as uuidv4 } from 'uuid';

async function createTestEnrollments() {
  console.log('Creating test enrollments for Feature #335...');

  // Get a program to create enrollments for
  const programList = await db.select({
    id: programs.id,
    title: programs.title,
  }).from(programs).limit(1);

  if (programList.length === 0) {
    console.error('No programs found!');
    process.exit(1);
  }

  const program = programList[0];
  console.log(`Using program: ${program.title} (${program.id})`);

  // Create test users and enrollments
  const testUserCount = 5;
  for (let i = 0; i < testUserCount; i++) {
    const userId = uuidv4();

    // Create test user
    await db.insert(users).values({
      id: userId,
      email: `test-enrollment-335-${i}@example.com`,
      passwordHash: 'hash',
      name: `Test Student ${i}`,
      role: 'student',
    });

    // Create enrollment
    await db.insert(enrollments).values({
      id: uuidv4(),
      userId,
      programId: program.id,
      status: 'active',
    });

    console.log(`Created enrollment ${i + 1}/${testUserCount}`);
  }

  // Count total enrollments for this program
  const { enrollments: enrollmentTable } = await import('./lib/db/schema');
  const { count } = await import('drizzle-orm');
  const [result] = await db.select({ count: count() }).from(enrollmentTable).where(eq(enrollments.programId, program.id));

  console.log(`\n✅ Created ${testUserCount} test enrollments`);
  console.log(`Total enrollments for program: ${result?.count || 0}`);
  console.log(`Program ID: ${program.id}`);

  process.exit(0);
}

createTestEnrollments().catch(console.error);
