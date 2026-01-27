import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function checkUsers() {
  const allUsers = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    role: users.role
  }).from(users).limit(10);

  console.log('Existing users:');
  allUsers.forEach(u => {
    console.log(`  - ${u.name} (${u.email}) - Role: ${u.role}`);
  });

  process.exit(0);
}

checkUsers().catch(console.error);
