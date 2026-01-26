import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const [admin] = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
  if (admin) {
    console.log('Admin found:');
    console.log('Email:', admin.email);
    console.log('Name:', admin.name);
  } else {
    console.log('No admin user found');
  }
}

checkAdmin().then(() => process.exit(0));
