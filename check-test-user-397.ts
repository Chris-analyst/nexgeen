import { db } from './lib/db/index';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUser() {
  const user = await db.select().from(users).where(eq(users.email, 'test@example.com')).limit(1);
  if (user.length > 0) {
    console.log('User exists:', user[0].email, user[0].name);
  } else {
    console.log('No user found');
  }
  process.exit(0);
}
checkUser();
