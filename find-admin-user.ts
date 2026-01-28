import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findAdmin() {
  const adminUsers = await db
    .select()
    .from(users)
    .where(eq(users.role, 'admin'))
    .limit(5);

  console.log('Found', adminUsers.length, 'admin users:');
  adminUsers.forEach(user => {
    console.log(`  - ${user.email} (id: ${user.id})`);
  });
}

findAdmin().catch(console.error);
