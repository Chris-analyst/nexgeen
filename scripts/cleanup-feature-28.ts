import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

(async () => {
  // Clean up test users
  const testEmails = [
    'feature28test_12345@test.com',
    'test_concurrent_login_feature_28@test.com',
    'browser_test_feature_28@test.com'
  ];

  for (const email of testEmails) {
    await db.delete(users).where(eq(users.email, email));
    console.log(`✅ Deleted test user: ${email}`);
  }
})();
