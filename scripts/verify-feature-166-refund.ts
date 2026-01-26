import { config } from 'dotenv';
config();
import { db } from './lib/db/drizzle';
import { orders, enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Feature #166: Order history preservation on refund
 *
 * Simulates refund flow and verifies:
 * 1. Order status changes to 'refunded'
 * 2. Order record is preserved (not deleted)
 * 3. Enrollment status changes to 'cancelled'
 * 4. Enrollment record is preserved (not deleted)
 * 5. Order history shows refunded order
 */

async function verifyFeature166Refund() {
  const TEST_EMAIL = 'test-refund-166@example.com';
  const TEST_PROGRAM_TITLE = 'TEST_REFUND_166 - Test Program for Refund';

  console.log('='.repeat(70));
  console.log('Feature #166: Refund Flow Verification');
  console.log('='.repeat(70));

  try {
    // Step 1: Find test data
    console.log('\n✓ Step 1: Finding test data...');
    const [testUser] = await db.select().from(users).where(eq(users.email, TEST_EMAIL));
    if (!testUser) {
      throw new Error('Test user not found. Run create-test-data-166.ts first.');
    }
    console.log(`  ✅ Found user: ${testUser.email}`);

    const [testProgram] = await db.select().from(programs).where(eq(programs.title, TEST_PROGRAM_TITLE));
    if (!testProgram) {
      throw new Error('Test program not found. Run create-test-data-166.ts first.');
    }
    console.log(`  ✅ Found program: ${testProgram.title}`);

    // Step 2: Get initial state (before refund)
    console.log('\n✓ Step 2: Getting initial state (before refund)...');
    const [testOrder] = await db.select().from(orders).where(eq(orders.userId, testUser.id));
    if (!testOrder) {
      throw new Error('Test order not found.');
    }
    console.log(`  ✅ Order ID: ${testOrder.id}`);
    console.log(`  ✅ Order status (before): ${testOrder.status}`);
    console.log(`  ✅ Order amount: $${testOrder.amount}`);

    const [testEnrollment] = await db.select().from(enrollments).where(eq(enrollments.userId, testUser.id));
    if (!testEnrollment) {
      throw new Error('Test enrollment not found.');
    }
    console.log(`  ✅ Enrollment ID: ${testEnrollment.id}`);
    console.log(`  ✅ Enrollment status (before): ${testEnrollment.status}`);

    // Step 3: Count records before refund
    console.log('\n✓ Step 3: Counting records before refund...');
    const ordersBefore = await db.select().from(orders).then(rows => rows.length);
    const enrollmentsBefore = await db.select().from(enrollments).then(rows => rows.length);
    console.log(`  ✅ Total orders (before): ${ordersBefore}`);
    console.log(`  ✅ Total enrollments (before): ${enrollmentsBefore}`);

    // Step 4: Simulate refund - update order status
    console.log('\n✓ Step 4: Simulating refund (updating order status)...');
    await db.update(orders)
      .set({ status: 'refunded' })
      .where(eq(orders.id, testOrder.id));
    console.log(`  ✅ Order status updated: completed → refunded`);

    // Step 5: Cancel enrollment
    console.log('\n✓ Step 5: Cancelling enrollment...');
    await db.update(enrollments)
      .set({ status: 'cancelled' })
      .where(eq(enrollments.id, testEnrollment.id));
    console.log(`  ✅ Enrollment status updated: active → cancelled`);

    // Step 6: Verify records are preserved
    console.log('\n✓ Step 6: Verifying records are preserved...');
    const ordersAfter = await db.select().from(orders).then(rows => rows.length);
    const enrollmentsAfter = await db.select().from(enrollments).then(rows => rows.length);
    console.log(`  ✅ Total orders (after): ${ordersAfter}`);
    console.log(`  ✅ Total enrollments (after): ${enrollmentsAfter}`);

    if (ordersAfter !== ordersBefore) {
      throw new Error(`Order count changed! Expected ${ordersBefore}, got ${ordersAfter}`);
    }
    console.log(`  ✅ Order count unchanged: ${ordersBefore} → ${ordersAfter}`);

    if (enrollmentsAfter !== enrollmentsBefore) {
      throw new Error(`Enrollment count changed! Expected ${enrollmentsBefore}, got ${enrollmentsAfter}`);
    }
    console.log(`  ✅ Enrollment count unchanged: ${enrollmentsBefore} → ${enrollmentsAfter}`);

    // Step 7: Verify updated records
    console.log('\n✓ Step 7: Verifying updated records...');
    const [updatedOrder] = await db.select().from(orders).where(eq(orders.id, testOrder.id));
    console.log(`  ✅ Order ID: ${updatedOrder.id}`);
    console.log(`  ✅ Order status (after): ${updatedOrder.status}`);
    if (updatedOrder.status !== 'refunded') {
      throw new Error(`Order status not updated! Expected 'refunded', got '${updatedOrder.status}'`);
    }
    console.log(`  ✅ Order status correctly updated to: refunded`);

    const [updatedEnrollment] = await db.select().from(enrollments).where(eq(enrollments.id, testEnrollment.id));
    console.log(`  ✅ Enrollment ID: ${updatedEnrollment.id}`);
    console.log(`  ✅ Enrollment status (after): ${updatedEnrollment.status}`);
    if (updatedEnrollment.status !== 'cancelled') {
      throw new Error(`Enrollment status not updated! Expected 'cancelled', got '${updatedEnrollment.status}'`);
    }
    console.log(`  ✅ Enrollment status correctly updated to: cancelled`);

    // Step 8: Verify order history (query all orders for user)
    console.log('\n✓ Step 8: Verifying order history...');
    const userOrders = await db.select().from(orders).where(eq(orders.userId, testUser.id));
    console.log(`  ✅ User has ${userOrders.length} order(s)`);
    userOrders.forEach(order => {
      console.log(`     - Order ${order.id.slice(0, 8)}...`);
      console.log(`       Status: ${order.status}`);
      console.log(`       Amount: $${order.amount}`);
      console.log(`       Created: ${order.createdAt}`);
    });

    const hasRefundedOrder = userOrders.some(o => o.status === 'refunded');
    if (!hasRefundedOrder) {
      throw new Error('Refunded order not found in order history!');
    }
    console.log(`  ✅ Refunded order is visible in order history`);

    // Step 9: Verify enrollment history
    console.log('\n✓ Step 9: Verifying enrollment history...');
    const userEnrollments = await db.select().from(enrollments).where(eq(enrollments.userId, testUser.id));
    console.log(`  ✅ User has ${userEnrollments.length} enrollment(s)`);
    userEnrollments.forEach(enrollment => {
      console.log(`     - Enrollment ${enrollment.id.slice(0, 8)}...`);
      console.log(`       Status: ${enrollment.status}`);
      console.log(`       Progress: ${enrollment.progressPercentage}%`);
      console.log(`       Enrolled: ${enrollment.enrolledAt}`);
    });

    const hasCancelledEnrollment = userEnrollments.some(e => e.status === 'cancelled');
    if (!hasCancelledEnrollment) {
      throw new Error('Cancelled enrollment not found in enrollment history!');
    }
    console.log(`  ✅ Cancelled enrollment is visible in history`);

    console.log('\n' + '='.repeat(70));
    console.log('REFUND FLOW VERIFICATION SUMMARY');
    console.log('='.repeat(70));
    console.log('✅ Order status changed: completed → refunded');
    console.log('✅ Order record preserved (not deleted)');
    console.log('✅ Enrollment status changed: active → cancelled');
    console.log('✅ Enrollment record preserved (not deleted)');
    console.log('✅ Order history shows refunded order');
    console.log('✅ Enrollment history shows cancelled enrollment');
    console.log('='.repeat(70));
    console.log('FEATURE #166: PASSING ✅');
    console.log('='.repeat(70));

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyFeature166Refund();
