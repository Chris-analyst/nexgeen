import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUser() {
  const user = await db.select().from(users).where(eq(users.email, 'feature95_1769510841384@test.com'));

  if (user.length > 0) {
    console.log('✅ Test user found:', user[0].email);
    console.log('User ID:', user[0].id);
    console.log('Name:', user[0].name);
    console.log('Role:', user[0].role);
  } else {
    console.log('❌ Test user NOT found. Need to create test user.');
  }
}

checkUser().catch(console.error);
