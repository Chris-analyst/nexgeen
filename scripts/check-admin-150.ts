import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const admin = await db.select().from(users).where(eq(users.email, 'admin@nexgeen.com'));
  if (admin.length > 0) {
    console.log('Admin user exists:', admin[0].email, 'Role:', admin[0].role, 'ID:', admin[0].id);
  } else {
    console.log('No admin user found with email admin@nexgeen.com');
  }
  process.exit(0);
}

checkAdmin();
