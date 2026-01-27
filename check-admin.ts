import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const [admin] = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
  if (admin) {
    console.log('Found admin:');
    console.log('  Name:', admin.name);
    console.log('  Email:', admin.email);
  } else {
    console.log('No admin user found');
  }
  process.exit(0);
}

checkAdmin().catch(console.error);
