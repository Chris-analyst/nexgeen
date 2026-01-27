import { db } from '../lib/db/drizzle';
import { orders, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupFeature74() {
  const testEmail = 'feature_74_test@example.com';

  console.log('=== Cleanup Feature #74 Test Data ===\n');

  // Get the user
  const [user] = await db.select().from(users).where(eq(users.email, testEmail));

  if (!user) {
    console.log('ℹ️  Test user not found, nothing to cleanup');
    process.exit(0);
  }

  // Delete orders for this user (cascade should handle this, but let's be explicit)
  const deletedOrders = await db.delete(orders).where(eq(orders.userId, user.id));
  console.log('✅ Deleted orders for test user');

  // Delete the user
  const deletedUser = await db.delete(users).where(eq(users.id, user.id));
  console.log('✅ Deleted test user:', testEmail);

  console.log('\n✅ Cleanup complete');
}

cleanupFeature74()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
