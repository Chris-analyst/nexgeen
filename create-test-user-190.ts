import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const [user] = await db.insert(users).values({
    email: 'test@example.com',
    passwordHash: hashedPassword,
    name: 'Test User',
    role: 'student',
  }).returning();

  console.log('Created test user:', user.email, 'ID:', user.id, 'role:', user.role);
  console.log('Password: password123');
}

createTestUser().then(() => process.exit(0));
