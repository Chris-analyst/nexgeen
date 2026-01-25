import { db } from './lib/db';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTestUser() {
  const testUsers = await db
    .select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(users)
    .eq(users.email, 'testloginuser12345@example.com')
    .limit(1);

  if (testUsers.length > 0) {
    console.log('Test user found:', JSON.stringify(testUsers[0], null, 2));
  } else {
    console.log('Test user not found, checking for any test users...');
    const allTestUsers = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(users)
      .like(users.email, 'test%')
      .limit(5);

    console.log('Found', allTestUsers.length, 'test users:', JSON.stringify(allTestUsers, null, 2));
  }
}

checkTestUser();
