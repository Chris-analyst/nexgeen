import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function checkAdmin() {
  const allUsers = await db.select().from(users);
  console.log('All users:', allUsers.map(u => ({ email: u.email, role: u.role })));
}

checkAdmin().catch(console.error);
