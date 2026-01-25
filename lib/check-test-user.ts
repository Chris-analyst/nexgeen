import { db } from './db/drizzle';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';

async function findTestUser() {
  const user = await db.select().from(users).where(eq(users.email, 'testloginuser12345@example.com')).limit(1);
  if (user.length > 0) {
    console.log('Test user found:', user[0].email);
    console.log('User ID:', user[0].id);
  } else {
    console.log('Test user not found');
  }
}

findTestUser().catch(console.error);
