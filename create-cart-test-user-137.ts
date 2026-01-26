import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const hashedPassword = await bcrypt.hash('Test123456', 10);

  const [user] = await db.insert(users)
    .values({
      email: 'cart-test-137@example.com',
      passwordHash: hashedPassword,
      name: 'Cart Test User 137',
      role: 'student',
    })
    .returning();

  console.log('Created test user:', user.email, 'ID:', user.id);
  process.exit(0);
}

createTestUser().catch(console.error);
