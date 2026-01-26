import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq, or, like } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #194...');

  // Delete test users created during verification
  const deletedUsers = await db
    .delete(users)
    .where(
      or(
        like(users.email, 'test-feature-194-%'),
        like(users.email, 'feature-194-%')
      )
    );

  console.log('✅ Test data cleaned up successfully');
  console.log('Deleted all users with email patterns: test-feature-194-% or feature-194-%');
}

cleanupTestData()
  .then(() => {
    process.exit(0);
  })
  .catch(error => {
    console.error('Cleanup error:', error);
    process.exit(1);
  });
