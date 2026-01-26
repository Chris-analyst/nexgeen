import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser198() {
  const testEmail = 'test@example.com';

  console.log(`Cleaning up test user: ${testEmail}`);

  const result = await db
    .delete(users)
    .where(eq(users.email, testEmail))
    .returning();

  if (result.length > 0) {
    console.log('✅ Test user deleted successfully');
    console.log('Deleted user:', result[0].email);
  } else {
    console.log('ℹ️ Test user not found (may have already been deleted)');
  }

  process.exit(0);
}

cleanupTestUser198().catch((error) => {
  console.error('❌ Error cleaning up test user:', error);
  process.exit(1);
});
