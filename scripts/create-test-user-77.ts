import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = 'feature_77_test@example.com';
  const password = await hash('password123', 10);

  // Check if user exists
  const existing = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email)
  });

  if (existing) {
    console.log('User already exists:', existing.id);
    return existing;
  }

  const user = await db.insert(users).values({
    email,
    name: 'Feature 77 Test User',
    passwordHash: password,
    role: 'student'
  }).returning();

  console.log('Created user:', user[0].id);
  return user[0];
}

createTestUser()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
