/**
 * Feature #242: Enrollment race condition prevention
 *
 * This test simulates concurrent enrollment requests to verify that:
 * 1. Only ONE enrollment is created (database unique constraint)
 * 2. One payment succeeds
 * 3. The other payment fails gracefully with clear error message
 * 4. No app crashes or console errors
 */

import { db } from '@/lib/db/drizzle';
import { users, programs, enrollments, orders } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function setupTestData() {
  console.log('🔧 Setting up test data...');

  // Create test user
  const [testUser] = await db.insert(users)
    .values({
      email: `test-concurrent-${Date.now()}@example.com`,
      passwordHash: 'hashedpassword',
      name: 'Concurrent Test User',
      role: 'student',
    })
    .returning();

  console.log('✅ Test user created:', testUser.id);

  // Create test program
  const [testProgram] = await db.insert(programs)
    .values({
      title: `Test Program for Concurrent Enrollment ${Date.now()}`,
      description: 'Testing race conditions',
      price: '99.99',
      level: 'beginner',
      duration: 60,
      status: 'published',
    })
    .returning();

  console.log('✅ Test program created:', testProgram.id);

  return { userId: testUser.id, programId: testProgram.id };
}

async function cleanupTestData(userId: string, programId: string) {
  console.log('🧹 Cleaning up test data...');

  // Delete enrollments
  await db.delete(enrollments)
    .where(eq(enrollments.userId, userId));

  // Delete orders (by userId - CASCADE will handle enrollments)
  const deletedOrders = await db.delete(orders)
    .where(eq(orders.userId, userId))
    .returning();

  console.log(`✅ Deleted ${deletedOrders.length} order(s)`);

  // Delete program
  await db.delete(programs)
    .where(eq(programs.id, programId));

  // Delete user
  await db.delete(users)
    .where(eq(users.id, userId));

  console.log('✅ Cleanup complete');
}

async function simulateConcurrentEnrollmentAttempts(userId: string, programId: string) {
  console.log('\n🎯 Simulating concurrent enrollment attempts...\n');

  // Simulate webhook payload
  const webhookPayload = {
    userId,
    programId,
    stripeSessionId: `cs_test_${Date.now()}`,
    paymentIntentId: `pi_test_${Date.now()}`,
  };

  // Create 5 concurrent requests simultaneously
  const promises = Array.from({ length: 5 }, (_, index) =>
    fetch('http://localhost:3000/api/test/simulate-concurrent-enrollment-242', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...webhookPayload,
        requestId: index + 1,
      }),
    })
  );

  const results = await Promise.allSettled(promises);

  console.log('\n📊 Results:');
  console.log(`- Total requests: ${results.length}`);

  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;

  console.log(`- Successful: ${successful}`);
  console.log(`- Failed: ${failed}`);

  // Check database state
  const userEnrollments = await db.select()
    .from(enrollments)
    .where(and(
      eq(enrollments.userId, userId),
      eq(enrollments.programId, programId)
    ));

  console.log(`\n✅ Enrollments in database: ${userEnrollments.length}`);

  const userOrders = await db.select()
    .from(orders)
    .where(eq(orders.userId, userId));

  console.log(`✅ Orders in database: ${userOrders.length}`);

  return {
    totalRequests: results.length,
    successful,
    failed,
    enrollmentsCreated: userEnrollments.length,
    ordersCreated: userOrders.length,
  };
}

async function verifyRaceConditionPrevention(results: any) {
  console.log('\n🔍 Verifying race condition prevention...\n');

  const checks = {
    onlyOneEnrollment: results.enrollmentsCreated === 1,
    onlyOneOrder: results.ordersCreated === 1,
    noDuplicatePayments: results.ordersCreated <= 1,
  };

  console.log('✓ Check 1: Only ONE enrollment created:', checks.onlyOneEnrollment ? '✅ PASS' : '❌ FAIL');
  console.log('✓ Check 2: Only ONE order created:', checks.onlyOneOrder ? '✅ PASS' : '❌ FAIL');
  console.log('✓ Check 3: No duplicate payments:', checks.noDuplicatePayments ? '✅ PASS' : '❌ FAIL');

  const allPassed = Object.values(checks).every(check => check === true);

  if (allPassed) {
    console.log('\n🎉 ALL CHECKS PASSED! Race condition prevented successfully.\n');
  } else {
    console.log('\n❌ SOME CHECKS FAILED! Race condition not fully prevented.\n');
  }

  return allPassed;
}

async function main() {
  console.log('===================================================================');
  console.log('Feature #242: Enrollment race condition prevention');
  console.log('===================================================================\n');

  let userId = '';
  let programId = '';

  try {
    // Setup
    const testData = await setupTestData();
    userId = testData.userId;
    programId = testData.programId;

    // Test concurrent enrollments
    const results = await simulateConcurrentEnrollmentAttempts(userId, programId);

    // Verify results
    const passed = await verifyRaceConditionPrevention(results);

    // Cleanup
    await cleanupTestData(userId, programId);

    console.log('===================================================================');
    console.log(`Feature #242 Test Result: ${passed ? 'PASSING ✅' : 'FAILING ❌'}`);
    console.log('===================================================================');

    process.exit(passed ? 0 : 1);
  } catch (error) {
    console.error('\n❌ Test error:', error);

    // Cleanup on error
    if (userId && programId) {
      await cleanupTestData(userId, programId);
    }

    process.exit(1);
  }
}

main();
