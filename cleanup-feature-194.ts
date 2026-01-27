import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanup() {
  // Clean up test users from Feature #194 validation tests
  await db
    .delete(users)
    .where(or(
      eq(users.email, 'a@b.co'),
      eq(users.email, 'test@feature194-validation-test.com')
    ));

  console.log('✅ Cleaned up test users from Feature #194 validation tests');
  process.exit(0);
}

cleanup().catch(console.error);
