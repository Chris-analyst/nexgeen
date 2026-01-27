import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

(async () => {
  const [user] = await db.select({
    id: users.id,
    email: users.email,
    tokenVersion: users.tokenVersion
  }).from(users).where(eq(users.email, 'feature28test_12345@test.com')).limit(1);

  if (user) {
    console.log('User:', user.email);
    console.log('Token Version:', user.tokenVersion);
  } else {
    console.log('User not found');
  }
})();
