import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = 'feature34test@example.com';
  const password = await hash('testpass123', 10);

  try {
    const user = await db.insert(users).values({
      email,
      passwordHash: password,
      name: 'Feature 34 Test User',
    }).returning();

    console.log('✅ Created test user:', user[0].id);
    console.log('   Email:', email);
    console.log('   Password: testpass123');
  } catch (error) {
    console.error('❌ Error creating test user:', error);
  }

  process.exit(0);
}

createTestUser();
