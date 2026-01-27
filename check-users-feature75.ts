import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import dotenv from 'dotenv';

dotenv.config();

async function checkUsers() {
  const allUsers = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role
    })
    .from(users)
    .limit(5);

  console.log('Existing users:');
  allUsers.forEach((u) => {
    console.log(`- ${u.email} (${u.name}) - ${u.role}`);
  });

  process.exit(0);
}

checkUsers().catch(console.error);
