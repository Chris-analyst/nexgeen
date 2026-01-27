import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findOrCreateUser() {
  // Try to find existing test user
  const existing = await db.select().from(users).where(eq(users.email, 'feature98-test@example.com'));

  if (existing.length > 0) {
    console.log('Found existing user:', existing[0].email);
    console.log('User ID:', existing[0].id);
  } else {
    console.log('Test user does not exist. Please register at http://localhost:3000/sign-up');
  }
}

findOrCreateUser().catch(console.error);
