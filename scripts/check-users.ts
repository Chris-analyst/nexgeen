import { config } from 'dotenv';
config();
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUser() {
  const user = await db.select().from(users).where(eq(users.email, 'testloginuser12345@example.com'));
  console.log('Found user:', user.length > 0 ? 'Yes' : 'No');
  if (user.length > 0) {
    console.log('User ID:', user[0].id);
    console.log('Name:', user[0].name);
    console.log('Role:', user[0].role);
  }

  // List all users
  const allUsers = await db.select().from(users);
  console.log('\nAll users in database:');
  allUsers.forEach(u => {
    console.log('- Email:', u.email, '| Name:', u.name, '| ID:', u.id);
  });
}

checkUser().catch(console.error).then(() => process.exit(0));
