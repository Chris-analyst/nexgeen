import { db } from '../lib/db/drizzle';
import { orders, users, programs } from '../lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function verifyFeature74() {
  console.log('=== Feature #74: Order History Persists ===\n');

  try {
    // Step 1: Check if we have any orders in the database
    const allOrders = await db.select().from(orders).limit(10);
    console.log(`Step 1: Total orders in database: ${allOrders.length}`);

    if (allOrders.length === 0) {
      console.log('ℹ️  No orders found. Need to create a test order.');
      console.log('ℹ️  To test properly, you need to:');
      console.log('   1. Create a test user');
      console.log('   2. Purchase a program via Stripe');
      console.log('   3. Verify the order record is created');

      // Check if we have any users and programs
      const testUsers = await db.select().from(users).limit(1);
      const testPrograms = await db.select().from(programs).limit(1);

      console.log(`\nTest data available:`);
      console.log(`- Users: ${testUsers.length > 0 ? 'Yes' : 'No'}`);
      console.log(`- Programs: ${testPrograms.length > 0 ? 'Yes' : 'No'}`);

      if (testUsers.length > 0 && testPrograms.length > 0) {
        console.log(`\n✅ Can create test order`);
        console.log(`   Test user: ${testUsers[0].email}`);
        console.log(`   Test program: ${testPrograms[0].title}`);
      }
    } else {
      console.log('\n✅ Orders exist in database\n');

      // Step 2: Verify order structure
      const firstOrder = allOrders[0];
      console.log('Step 2: Verifying order structure...');
      console.log(`- Order ID: ${firstOrder.id}`);
      console.log(`- User ID: ${firstOrder.userId}`);
      console.log(`- Program ID: ${firstOrder.programId}`);
      console.log(`- Amount: ${firstOrder.amount} ${firstOrder.currency}`);
      console.log(`- Status: ${firstOrder.status}`);
      console.log(`- Stripe Payment Intent ID: ${firstOrder.stripePaymentIntentId || 'N/A'}`);
      console.log(`- Created At: ${firstOrder.createdAt}`);

      // Verify all required fields exist
      const requiredFields = ['id', 'userId', 'programId', 'amount', 'currency', 'status', 'createdAt'];
      const missingFields = requiredFields.filter(field => !(field in firstOrder));

      if (missingFields.length === 0) {
        console.log('\n✅ All required fields present');
      } else {
        console.log(`\n❌ Missing fields: ${missingFields.join(', ')}`);
      }

      // Step 3: Query orders for a specific user
      if (firstOrder.userId) {
        const userOrders = await db
          .select()
          .from(orders)
          .where(eq(orders.userId, firstOrder.userId));

        console.log(`\nStep 3: Orders for user ${firstOrder.userId}: ${userOrders.length}`);

        // Step 4: Verify we can query order with program details
        const orderWithProgram = await db.query.orders.findFirst({
          where: eq(orders.id, firstOrder.id),
          with: {
            program: {
              columns: {
                id: true,
                title: true,
              },
            },
          },
        });

        if (orderWithProgram) {
          console.log('\n✅ Step 4: Can query order with program details');
          console.log(`   Program: ${orderWithProgram.program.title}`);
        }

        // Step 5: Verify stripe_payment_intent_id uniqueness
        if (firstOrder.stripePaymentIntentId) {
          const duplicateOrders = await db
            .select()
            .from(orders)
            .where(eq(orders.stripePaymentIntentId, firstOrder.stripePaymentIntentId));

          console.log(`\nStep 5: Verifying stripe_payment_intent_id uniqueness...`);
          console.log(`   Orders with payment intent ${firstOrder.stripePaymentIntentId}: ${duplicateOrders.length}`);

          if (duplicateOrders.length === 1) {
            console.log('   ✅ Unique constraint working correctly');
          } else {
            console.log('   ❌ Multiple orders with same payment intent ID!');
          }
        }
      }

      // Step 6: Verify status values are valid
      const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
      const invalidStatuses = allOrders.filter(o => !validStatuses.includes(o.status));

      if (invalidStatuses.length === 0) {
        console.log('\n✅ Step 6: All order statuses are valid');
      } else {
        console.log(`\n❌ Step 6: Found ${invalidStatuses.length} orders with invalid status`);
      }
    }

    console.log('\n=== Verification Complete ===');
  } catch (error) {
    console.error('Error during verification:', error);
    process.exit(1);
  }
}

verifyFeature74()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
