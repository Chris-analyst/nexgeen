import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const hashedPassword = await hash('Test1234!', 10);

  const [user] = await db.insert(users).values({
    email: 'feature134@nexgeen.test',
    passwordHash: hashedPassword,
    name: 'Feature 134 Test User',
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✅ Test user created:');
  console.log('   Email:', user.email);
  console.log('   Password: Test1234!');
  console.log('   ID:', user.id);
}

createTestUser().catch(console.error);
