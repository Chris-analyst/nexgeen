import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function checkExistingUsers() {
  console.log('Checking for existing users in database...\n');

  const allUsers = await db.select().from(users);

  console.log(`Total users found: ${allUsers.length}\n`);

  if (allUsers.length > 0) {
    console.log('Existing users:');
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email}, Name: ${user.name}, Role: ${user.role}`);
    });
  } else {
    console.log('No users found in database.');
  }

  process.exit(0);
}

checkExistingUsers().catch(console.error);
