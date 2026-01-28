import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmins() {
  const adminUsers = await db.select().from(users).where(eq(users.role, 'admin'));
  console.log('Admin users found:', adminUsers.length);
  adminUsers.forEach((user, i) => {
    console.log(`Admin ${i + 1}: ${user.email} (id: ${user.id})`);
  });
  process.exit(0);
}

checkAdmins().catch(console.error);
