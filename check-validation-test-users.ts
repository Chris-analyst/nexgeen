import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { or, like, eq } from 'drizzle-orm';

async function checkTestUsers() {
  // Check if any test users were created
  const testUsers = await db
    .select()
    .from(users)
    .where(or(
      like(users.email, 'invalid-email%'),
      eq(users.email, 'test@example.com')
    ))
    .limit(10);

  console.log('Test users found:', testUsers.length);
  if (testUsers.length > 0) {
    console.log('WARNING: Invalid users were created!');
    console.log(JSON.stringify(testUsers, null, 2));
    process.exit(1);
  } else {
    console.log('✅ SUCCESS: No invalid users were created in database');
    process.exit(0);
  }
}

checkTestUsers().catch(console.error);
