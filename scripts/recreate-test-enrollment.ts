import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function recreateEnrollment() {
  console.log('=== Recreating Test Enrollment ===\n');

  // Get test user
  const userList = await db.select().from(users).where(eq(users.email, 'testuser11@nexgeen.test'));
  if (userList.length === 0) {
    console.log('❌ Test user not found');
    return;
  }
  const user = userList[0];
  console.log(`✅ Found user: ${user.id}`);

  // Get program
  const programList = await db.select().from(programs).limit(1);
  if (programList.length === 0) {
    console.log('❌ No programs found - need to create one first');
    return;
  }
  const program = programList[0];
  console.log(`✅ Found program: ${program.title} (${program.id})`);

  // Check if enrollment already exists
  const existingEnrollments = await db.select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id));

  if (existingEnrollments.length > 0) {
    console.log(`⚠️  User already has ${existingEnrollments.length} enrollment(s)`);
    console.log('Enrollment IDs:', existingEnrollments.map(e => e.id).join(', '));
    return;
  }

  // Create new enrollment
  const newEnrollment = {
    id: crypto.randomUUID(),
    userId: user.id,
    programId: program.id,
    status: 'active' as const,
    progress: 0,
    progressPercentage: 0,
    enrolledAt: new Date(),
  };

  await db.insert(enrollments).values(newEnrollment);

  console.log('\n✅ Created new enrollment:');
  console.log(`   ID: ${newEnrollment.id}`);
  console.log(`   User: ${user.email}`);
  console.log(`   Program: ${program.title}`);
  console.log(`   Status: ${newEnrollment.status}`);
  console.log(`   Enrolled: ${newEnrollment.enrolledAt.toISOString()}`);
}

recreateEnrollment()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
