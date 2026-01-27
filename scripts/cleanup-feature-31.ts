import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  await db.delete(users).where(eq(users.email, 'feature_31_test@example.com'));
  console.log('Test user deleted: feature_31_test@example.com');
}

cleanup()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
