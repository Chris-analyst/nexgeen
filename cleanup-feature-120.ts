import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  await db.delete(users).where(eq(users.email, 'feature-120-test@example.com'));
  console.log('Test user deleted successfully');
  process.exit(0);
}

cleanup().catch(console.error);
