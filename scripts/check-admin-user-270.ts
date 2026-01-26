import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdminUsers() {
  const adminUsers = await db.select().from(users).where(eq(users.role, 'admin'));

  console.log('Found', adminUsers.length, 'admin users:');
  for (const user of adminUsers) {
    console.log(`  - Email: ${user.email}`);
    console.log(`    ID: ${user.id}`);
    console.log(`    Name: ${user.name || 'N/A'}`);
    console.log(`    Email Verified: ${user.emailVerified}`);
    console.log();
  }

  process.exit(0);
}

checkAdminUsers().catch(console.error);
