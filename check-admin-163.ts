import { db } from './lib/db';
import { users } from './lib/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const adminEmail = 'feature163-admin@nexgeen.test';
  const admin = await db.select().from(users).where(eq(users.email, adminEmail));

  if (admin.length > 0) {
    console.log('Admin user exists:', adminEmail);
  } else {
    console.log('Admin user does not exist:', adminEmail);
  }
}

main();
