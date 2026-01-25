import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  await db.delete(users).where(eq(users.email, 'concurrent-ui-test-1769384568802@example.com'));
  console.log('✅ Test user cleaned up');
}

cleanup().then(() => process.exit(0));
