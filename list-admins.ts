import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function listAdmins() {
  const admins = await db.select().from(users).where(eq(users.role, 'admin'));
  console.log('Admin users:');
  admins.forEach(u => {
    console.log(`  - ${u.email} (ID: ${u.id})`);
  });
  process.exit(0);
}

listAdmins();
