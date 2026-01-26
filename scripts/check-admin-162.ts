import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const admin = await db.select().from(users).where(eq(users.email, 'admin@test.com')).limit(1);

  if (admin.length > 0) {
    console.log('Admin user exists:', admin[0].email, 'Role:', admin[0].role);
  } else {
    console.log('No admin user found');
  }

  process.exit(0);
}

checkAdmin().catch(console.error);
