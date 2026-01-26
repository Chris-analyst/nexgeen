import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findTestUser() {
  const user = await db.query.users.findFirst({
    where: eq(users.email, 'test@example.com')
  });
  if (user) {
    console.log('Found test user:', user.email, 'role:', user.role);
  } else {
    console.log('No test user found');
  }
}

findTestUser().then(() => process.exit(0));
