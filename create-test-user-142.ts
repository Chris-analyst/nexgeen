import { db } from './lib/db/drizzle';
import { users, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const email = 'feature142@test.com';
  const password = 'password123';
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  // Check if user exists
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  let userId: string;

  if (existingUser.length > 0) {
    console.log('User already exists, deleting...');
    await db.delete(users).where(eq(users.id, existingUser[0].id));
  }

  // Create new user
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: 'Feature 142 Test User',
      role: 'student',
      emailVerified: true,
    })
    .returning();

  userId = newUser[0].id;
  console.log('✅ Created user:', email);
  console.log('   Password:', password);

  // Create enrollment
  const newEnrollment = await db
    .insert(enrollments)
    .values({
      userId,
      programId,
      status: 'active',
      progressPercentage: 0,
    })
    .returning();

  console.log('✅ Created enrollment for program:', programId);
  console.log('\n🔐 Sign in credentials:');
  console.log('   Email:', email);
  console.log('   Password:', password);

  process.exit(0);
}

createTestUser().catch(console.error);
