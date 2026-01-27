import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature63() {
  const testEmail = 'TEST_VERIFY_12345@example.com';

  try {
    // Query for the test user
    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt
      })
      .from(users)
      .where(eq(users.email, testEmail))
      .limit(1);

    if (result.length > 0) {
      const user = result[0];
      console.log('✅ User record found in database:');
      console.log('   ID:', user.id);
      console.log('   Name:', user.name);
      console.log('   Email:', user.email);
      console.log('   Role:', user.role);
      console.log('   Created At:', user.createdAt);
      console.log('\n✅ Feature #63 VERIFIED: User registration persists in database');
      return user.id;
    } else {
      console.log('❌ User record NOT found in database');
      console.log('   This means registration did not persist properly');
      console.log('\n❌ Feature #63 FAILED: User registration does not persist');
      return null;
    }
  } catch (error) {
    console.error('❌ Error querying database:', error);
    return null;
  }
}

// Run the verification
verifyFeature63()
  .then((userId) => {
    if (userId) {
      console.log('\nUser ID for cleanup:', userId);
    }
    process.exit(userId ? 0 : 1);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
