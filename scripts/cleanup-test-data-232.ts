import { db } from './lib/db/drizzle';
import { orders, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for feature #232...\n');

  // Get test user
  const testUser = await db.query.users.findFirst({
    where: eq(users.email, 'test_orders_232@example.com'),
  });

  if (!testUser) {
    console.log('No test user found, nothing to clean up.');
    return;
  }

  // Get test program
  const testProgram = await db.query.programs.findFirst({
    where: eq(programs.title, 'FEATURE_232_TEST_PROGRAM'),
  });

  if (!testProgram) {
    console.log('No test program found.');
  }

  // Delete test orders
  const deletedOrders = await db.delete(orders)
    .where(eq(orders.userId, testUser.id))
    .returning();

  console.log(`✓ Deleted ${deletedOrders.length} test orders`);

  // Delete test program
  if (testProgram) {
    await db.delete(programs)
      .where(eq(programs.id, testProgram.id));
    console.log('✓ Deleted test program');
  }

  // Delete test user
  await db.delete(users)
    .where(eq(users.id, testUser.id));
  console.log('✓ Deleted test user');

  console.log('\n✅ Cleanup complete!');
}

cleanupTestData()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
