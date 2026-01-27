import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestUser() {
  const email = 'feature49-test@example.com';
  const password = await hashPassword('testpass123');

  // Check if user exists
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    console.log('✅ Test user already exists:', email);
    console.log('   User ID:', existing.id);
    process.exit(0);
  }

  // Create test user
  const [user] = await db
    .insert(users)
    .values({
      email,
      passwordHash: password,
      name: 'Feature 49 Test User',
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log('✅ Test user created successfully!');
  console.log('   Email:', email);
  console.log('   Password: testpass123');
  console.log('   User ID:', user.id);
  console.log('   Role:', user.role);
  process.exit(0);
}

createTestUser().catch(console.error);
