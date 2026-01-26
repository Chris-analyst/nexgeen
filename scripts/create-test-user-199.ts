import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const hashedPassword = await bcrypt.hash('Test123!', 10);

  const [user] = await db.insert(users).values({
    email: 'testuser199@example.com',
    passwordHash: hashedPassword,
    name: 'Test User 199',
  }).returning();

  console.log('✓ Created test user:', user.email);
  console.log('  Password: Test123!');
  console.log('  ID:', user.id);
}

createTestUser()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
