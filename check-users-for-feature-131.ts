import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function checkUsers() {
  const allUsers = await db.select().from(users).limit(5);
  console.log('Users in database:', allUsers.length);
  allUsers.forEach(u => {
    console.log(`- ${u.email} (id: ${u.id})`);
  });
}

checkUsers().then(() => process.exit(0));
