import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupFeature192TestData() {
  console.log('Cleaning up Feature #192 test data...\n');

  // Delete the test user we created
  const [deletedUser] = await db
    .delete(users)
    .where(eq(users.email, 'feature-192-unique@example.com'))
    .returning();

  if (deletedUser) {
    console.log('✅ Deleted test user:');
    console.log(`   Email: ${deletedUser.email}`);
    console.log(`   Name: ${deletedUser.name}`);
    console.log(`   ID: ${deletedUser.id}`);
    console.log('\n✅ Feature #192 test data cleaned up successfully!');
  } else {
    console.log('⚠️  Test user not found (may have been already deleted)');
  }

  process.exit(0);
}

cleanupFeature192TestData().catch(console.error);
