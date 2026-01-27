import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_EMAIL = 'feature_83_test_1740636993108@example.com';

async function quickCheck() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_EMAIL))
    .limit(1);

  if (user) {
    console.log('Email verified:', user.emailVerified);
    console.log('User:', user.email);
    console.log('Name:', user.name);
    console.log('Role:', user.role);
    console.log('Token version:', user.tokenVersion);
  } else {
    console.log('User not found');
  }
}

quickCheck();
