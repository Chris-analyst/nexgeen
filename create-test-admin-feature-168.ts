import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestAdmin() {
  const email = 'test-admin-168@example.com';
  const password = await hash('testpass123', 10);

  // Check if user exists
  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });

  if (existing) {
    console.log('Test admin already exists:', email);
    process.exit(0);
  }

  // Create admin user
  const [user] = await db
    .insert(users)
    .values({
      email,
      passwordHash: password,
      name: 'Test Admin 168',
      role: 'admin',
      emailVerified: true,
    })
    .returning();

  console.log('Created test admin:', email);
  console.log('User ID:', user.id);
  process.exit(0);
}

createTestAdmin().catch(console.error);
