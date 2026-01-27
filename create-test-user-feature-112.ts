import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

async function createTestUser() {
  const email = `feature112_test_${Date.now()}@test.com`;
  const password = 'test123456';
  const hashedPassword = await bcrypt.hash(password, 10);

  const [user] = await db
    .insert(users)
    .values({
      id: randomUUID(),
      email,
      passwordHash: hashedPassword,
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log('✅ Test user created:');
  console.log('  Email:', email);
  console.log('  Password:', password);
  console.log('  User ID:', user.id);
  console.log('  Role:', user.role);
}

createTestUser();
