import { db } from './lib/db/drizzle';
import { orders, programs, users } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #249...');

  // Delete test orders
  const deletedOrders = await db.delete(orders).where(
    and(
      eq(orders.userId, (await db.select().from(users).where(eq(users.email, 'admin-249@example.com')))[0]?.id || '')
    )
  );
  console.log('✅ Deleted test orders');

  // Delete test program
  await db.delete(programs).where(eq(programs.title, 'Test Sales Program 249'));
  console.log('✅ Deleted test program');

  // Delete test admin
  await db.delete(users).where(eq(users.email, 'admin-249@example.com'));
  console.log('✅ Deleted test admin');

  console.log('\n✅ Test data cleaned up successfully!');
}

cleanupTestData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error cleaning up test data:', error);
    process.exit(1);
  });
