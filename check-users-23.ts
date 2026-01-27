import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function checkUsers() {
  try {
    const allUsers = await db.select({
      id: users.id,
      email: users.email,
      name: users.name,
    }).from(users).limit(10);

    console.log('Existing users:');
    allUsers.forEach((user) => {
      console.log(`- ${user.email} (ID: ${user.id}, Name: ${user.name})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error checking users:', error);
    process.exit(1);
  }
}

checkUsers();
