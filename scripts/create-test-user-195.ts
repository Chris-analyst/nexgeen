import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser195() {
  const email = 'test-feature-195@example.com';
  const passwordHash = await hash('TestPassword123!', 10);

  const [user] = await db.insert(users)
    .values({
      email,
      passwordHash,
      name: 'Test User 195 - Phone Validation',
    })
    .returning();

  console.log('✅ Test user created:', user.id);
  console.log('Email:', email);
  console.log('Password: TestPassword123!');
  process.exit(0);
}

createTestUser195().catch(console.error);
