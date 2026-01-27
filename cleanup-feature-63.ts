import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupFeature63() {
  const testEmail = 'TEST_VERIFY_12345@example.com';

  try {
    // Delete the test user
    const result = await db
      .delete(users)
      .where(eq(users.email, testEmail))
      .returning({ id: users.id, email: users.email });

    if (result.length > 0) {
      const deleted = result[0];
      console.log('✅ Test user deleted successfully:');
      console.log('   ID:', deleted.id);
      console.log('   Email:', deleted.email);
      console.log('\n✅ Cleanup complete for Feature #63');
      return deleted.id;
    } else {
      console.log('⚠️  No user found with email:', testEmail);
      console.log('   (May have already been deleted)');
      return null;
    }
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    return null;
  }
}

// Run the cleanup
cleanupFeature63()
  .then((userId) => {
    process.exit(userId ? 0 : 1);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
