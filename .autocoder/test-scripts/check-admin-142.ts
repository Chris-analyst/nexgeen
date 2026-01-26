import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const adminEmail = 'admin@nexgeen.com';
  const results = await db
    .select()
    .from(users)
    .where(eq(users.email, adminEmail));

  if (results.length > 0) {
    console.log('Admin user found');
    console.log('Email:', adminEmail);
    console.log('User ID:', results[0].id);
    console.log('Role:', results[0].role);
  } else {
    console.log('Admin user not found');
  }
  process.exit(0);
}

checkAdmin().catch(console.error);
