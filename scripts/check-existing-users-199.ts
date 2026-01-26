import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUsers() {
  const allUsers = await db.select().from(users).limit(5);

  console.log('Existing users:');
  allUsers.forEach(user => {
    console.log(`- ${user.email} (ID: ${user.id})`);
  });
}

checkUsers()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
