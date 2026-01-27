import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  // Check for admin users
  const adminUsers = await db.select().from(users).where(eq(users.role, 'admin'));

  console.log('Admin users found:', adminUsers.length);
  console.log('');

  if (adminUsers.length > 0) {
    adminUsers.forEach((admin, i) => {
      console.log(`Admin ${i + 1}:`);
      console.log('  Email:', admin.email);
      console.log('  Name:', admin.name);
      console.log('  ID:', admin.id);
      console.log('');
    });
  } else {
    console.log('No admin users found');
  }

  process.exit(0);
}

checkAdmin().catch(console.error);
