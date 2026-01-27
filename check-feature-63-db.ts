import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config();

async function checkUser() {
  const email = 'TEST_VERIFY_12345@example.com';

  console.log('\n=== Feature #63 Database Verification ===');
  console.log(`Querying for email: ${email}\n`);

  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (foundUsers.length === 0) {
    console.log('❌ FAILED: No user found with this email');
    process.exit(1);
  }

  const user = foundUsers[0];
  console.log('✅ SUCCESS: User record found in database');
  console.log('\nUser Details:');
  console.log(`- ID: ${user.id}`);
  console.log(`- Name: ${user.name}`);
  console.log(`- Email: ${user.email}`);
  console.log(`- Role: ${user.role}`);
  console.log(`- Created At: ${user.createdAt}`);
  console.log(`- Updated At: ${user.updatedAt}`);

  process.exit(0);
}

checkUser().catch(console.error);
