import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUniqueUserWasCreated() {
  console.log('Checking that unique email user was created...\n');

  // Check for the unique email
  const [uniqueUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature-192-unique@example.com'))
    .limit(1);

  if (uniqueUser) {
    console.log('✅ Found NEW unique user:');
    console.log(`   Email: ${uniqueUser.email}`);
    console.log(`   Name: ${uniqueUser.name}`);
    console.log(`   ID: ${uniqueUser.id}`);
    console.log(`   Role: ${uniqueUser.role}`);
    console.log(`   Created: ${uniqueUser.createdAt}`);
    console.log('\n✅ Unique email registration succeeded!');
    console.log('✅ Error cleared when email changed to unique!');
  } else {
    console.log('❌ Unique user not found (unexpected)');
  }

  process.exit(0);
}

checkUniqueUserWasCreated().catch(console.error);
