import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const [user] = await db.insert(users).values({
    name: 'Test User',
    email: 'test@example.com',
    passwordHash: hashedPassword,
    role: 'student'
  }).returning();

  console.log('Test user created:');
  console.log(`- Email: test@example.com`);
  console.log(`- Password: password123`);
  console.log(`- User ID: ${user.id}`);

  process.exit(0);
}

createTestUser().catch(console.error);
