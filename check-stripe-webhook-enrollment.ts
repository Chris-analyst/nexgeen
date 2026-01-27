import { db } from './lib/db/drizzle';
import { orders, enrollments, programs, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Test Feature #112: Stripe payment confirmation updates enrollment
 *
 * This script verifies that:
 * 1. A completed Stripe payment creates an order record
 * 2. The order has a valid stripePaymentIntentId
 * 3. The webhook creates an enrollment record
 * 4. The enrollment has status = 'active'
 */

async function checkStripeWebhookEnrollment() {
  console.log('=== Feature #112 Test: Stripe Payment Confirmation Updates Enrollment ===\n');

  // Get the most recent completed order
  const recentOrders = await db
    .select({
      id: orders.id,
      userId: orders.userId,
      programId: orders.programId,
      amount: orders.amount,
      stripePaymentIntentId: orders.stripePaymentIntentId,
      status: orders.status,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .orderBy(orders.createdAt)
    .limit(10);

  if (recentOrders.length === 0) {
    console.log('❌ No orders found in database');
    console.log('Please complete a test purchase first');
    return;
  }

  console.log(`Found ${recentOrders.length} recent orders\n`);

  // Check the most recent order
  const latestOrder = recentOrders[recentOrders.length - 1];
  console.log('Latest Order:');
  console.log('  ID:', latestOrder.id);
  console.log('  Amount:', latestOrder.amount);
  console.log('  Payment Intent ID:', latestOrder.stripePaymentIntentId);
  console.log('  Status:', latestOrder.status);
  console.log('  Created:', latestOrder.createdAt);

  if (latestOrder.status !== 'completed') {
    console.log(`\n❌ Order status is "${latestOrder.status}", expected "completed"`);
    return;
  }

  if (!latestOrder.stripePaymentIntentId) {
    console.log('\n❌ No payment_intent_id found for this order');
    return;
  }

  console.log('\n✅ Step 1-4: Order exists with payment_intent_id and status = "completed"');

  // Check for matching enrollment
  const userEnrollments = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, latestOrder.userId));

  const matchingEnrollment = userEnrollments.find(
    (e) => e.programId === latestOrder.programId
  );

  if (!matchingEnrollment) {
    console.log('\n❌ No enrollment found for user:', latestOrder.userId);
    console.log('Expected enrollment for program:', latestOrder.programId);
    return;
  }

  console.log('\n✅ Step 5-6: Enrollment record found');
  console.log('  Enrollment ID:', matchingEnrollment.id);
  console.log('  Program ID:', matchingEnrollment.programId);
  console.log('  Status:', matchingEnrollment.status);
  console.log('  Enrolled At:', matchingEnrollment.enrolledAt);

  if (matchingEnrollment.status !== 'active') {
    console.log(`\n❌ Enrollment status is "${matchingEnrollment.status}", expected "active"`);
    return;
  }

  console.log('\n✅ Step 7-8: Enrollment status is "active"');

  // Get program details
  const programDetails = await db
    .select({
      title: programs.title,
    })
    .from(programs)
    .where(eq(programs.id, latestOrder.programId))
    .limit(1);

  // Get user details
  const userDetails = await db
    .select({
      email: users.email,
    })
    .from(users)
    .where(eq(users.id, latestOrder.userId))
    .limit(1);

  console.log('\n📋 Summary:');
  console.log('  User:', userDetails[0]?.email || 'Unknown');
  console.log('  Program:', programDetails[0]?.title || 'Unknown');
  console.log('  Order Amount:', latestOrder.amount);
  console.log('  Payment Intent:', latestOrder.stripePaymentIntentId?.substring(0, 20) + '...');
  console.log('  Enrollment ID:', matchingEnrollment.id);
  console.log('  Enrollment Status:', matchingEnrollment.status);
  console.log('\n✅ FEATURE #112 PASSING: Stripe webhook correctly creates enrollment\n');
}

checkStripeWebhookEnrollment()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error running test:', error);
    process.exit(1);
  });
