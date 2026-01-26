import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser() {
  await db.delete(users)
    .where(eq(users.email, 'cart-test-137@example.com'));

  console.log('Deleted test user: cart-test-137@example.com');
  process.exit(0);
}

cleanupTestUser().catch(console.error);
