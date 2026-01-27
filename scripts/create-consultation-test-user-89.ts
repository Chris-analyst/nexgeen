import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const email = 'feature89_test@example.com';
  const password = await bcrypt.hash('TestPassword123', 10);

  // Check if user exists
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    console.log('✅ Test user already exists:', email);
    console.log('   ID:', existing.id);
    console.log('   Name:', existing.name);
    console.log('   Role:', existing.role);
    return existing;
  }

  // Create new user
  const [newUser] = await db
    .insert(users)
    .values({
      email,
      name: 'Feature 89 Test Student',
      passwordHash: password,
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log('✅ Test student user created:');
  console.log('   ID:', newUser.id);
  console.log('   Email:', email);
  console.log('   Password: TestPassword123');
  console.log('   Role: student');

  return newUser;
}

createTestUser()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Failed to create test user:', error);
    process.exit(1);
  });
