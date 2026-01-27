import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUserTiming() {
  // Get the test user
  const testUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test@example.com'))
    .limit(1);

  if (testUsers.length === 0) {
    console.log('✅ No test user found - validation prevented creation');
    process.exit(0);
  }

  const user = testUsers[0];
  const now = new Date();
  const timeDiff = now.getTime() - new Date(user.updatedAt).getTime();
  const minutesAgo = Math.floor(timeDiff / 60000);

  console.log('User found:', user.email);
  console.log('Created at:', user.createdAt);
  console.log('Updated at:', user.updatedAt);
  console.log('Minutes since update:', minutesAgo);

  // If updated more than 5 minutes ago, it's from a previous test
  if (minutesAgo > 5) {
    console.log('✅ User was created in a previous test (more than 5 minutes ago)');
    console.log('✅ Recent validation tests did NOT create this user');
    process.exit(0);
  } else {
    console.log('⚠️  User was recently updated - might be from current test');
    process.exit(1);
  }
}

checkUserTiming().catch(console.error);
