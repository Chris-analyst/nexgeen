import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getTestUser() {
  const testUser = await db
    .select()
    .from(users)
    .where(eq(users.email, 'testuser11@nexgeen.test'))
    .limit(1);

  if (testUser.length > 0) {
    console.log('User ID:', testUser[0].id);
    console.log('Email:', testUser[0].email);
    console.log('Name:', testUser[0].name);
    console.log('\nTry password: password123 or test123456');
  } else {
    console.log('User not found');
  }

  process.exit(0);
}

getTestUser().catch(console.error);
