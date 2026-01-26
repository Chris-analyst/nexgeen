import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = 'testuser201@example.com';
  const passwordHash = await hash('password123', 10);

  try {
    const [user] = await db.insert(users).values({
      email,
      passwordHash,
      name: 'Test User 201',
    }).returning();

    console.log('✅ Test user created:', user);
    console.log('Email:', email);
    console.log('Password: password123');
  } catch (error) {
    console.error('❌ Error creating user:', error);
  } finally {
    process.exit(0);
  }
}

createTestUser();
