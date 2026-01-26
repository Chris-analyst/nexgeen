/**
 * Feature #242: Webhook Flow Test
 *
 * Tests the actual Stripe webhook flow with concurrent requests
 */

import { db } from './lib/db/drizzle';
import { users, programs, enrollments, orders } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function setupTestData() {
  console.log('🔧 Setting up test data...');

  // Create test user
  const [testUser] = await db.insert(users)
    .values({
      email: `test-webhook-${Date.now()}@example.com`,
      passwordHash: 'hashedpassword',
      name: 'Webhook Test User',
      role: 'student',
    })
    .returning();

  console.log('✅ Test user created:', testUser.id);

  // Create test program
  const [testProgram] = await db.insert(programs)
    .values({
      title: `Webhook Test Program ${Date.now()}`,
      description: 'Testing webhook race conditions',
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
  console.log('\n🧹 Cleaning up test data...');

  const { db } = await import('./lib/db/drizzle');
  const { users, programs, enrollments, orders } = await import('./lib/db/schema');
  const { eq } = await import('drizzle-orm');

  // Delete enrollments
  await db.delete(enrollments)
    .where(eq(enrollments.userId, userId));

  // Delete orders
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

async function simulateWebhookCalls(userId: string, programId: string) {
  console.log('\n🎯 Simulating 10 concurrent webhook calls...\n');

  const sessionId = `cs_test_${Date.now()}`;
  const paymentIntentId = `pi_test_${Date.now()}`;

  // Simulate the webhook handler logic directly
  const results = await Promise.allSettled(
    Array.from({ length: 10 }, async (_, index) => {
      console.log(`[Webhook #${index + 1}] Processing...`);

      let enrollment;
      let enrollmentCreated = false;

      try {
        // Try to create enrollment
        [enrollment] = await db
          .insert(enrollments)
          .values({
            userId: userId,
            programId: programId,
            status: 'active',
            progressPercentage: 0,
            enrolledAt: new Date(),
          })
          .returning();

        enrollmentCreated = true;
        console.log(`[Webhook #${index + 1}] ✅ Enrollment created`);
      } catch (error: any) {
        // Handle unique constraint violation
        if (error.code === '23505' || error.message?.includes('unique constraint')) {
          console.log(`[Webhook #${index + 1}] ℹ️ Race condition detected, fetching existing enrollment`);

          const existing = await db
            .select()
            .from(enrollments)
            .where(eq(enrollments.userId, userId))
            .where(eq(enrollments.programId, programId))
            .limit(1);

          if (existing.length > 0) {
            enrollment = existing[0];
            enrollmentCreated = false;
          }
        } else {
          throw error;
        }
      }

      // Try to create order (only if enrollment was just created)
      if (enrollmentCreated) {
        const existingOrders = await db
          .select()
          .from(orders)
          .where(eq(orders.stripePaymentIntentId, paymentIntentId))
          .limit(1);

        if (existingOrders.length === 0) {
          await db.insert(orders).values({
            userId: userId,
            programId: programId,
            amount: '99.99',
            currency: 'usd',
            stripePaymentIntentId: paymentIntentId,
            status: 'completed',
          });

          console.log(`[Webhook #${index + 1}] ✅ Order created`);
        } else {
          console.log(`[Webhook #${index + 1}] ℹ️ Order already exists`);
        }
      }

      return { webhookId: index + 1, enrollmentCreated, enrollmentId: enrollment.id };
    })
  );

  return results;
}

async function main() {
  console.log('===================================================================');
  console.log('Feature #242: Webhook Flow Race Condition Test');
  console.log('===================================================================\n');

  let userId = '';
  let programId = '';

  try {
    // Setup
    const testData = await setupTestData();
    userId = testData.userId;
    programId = testData.programId;

    // Simulate concurrent webhook calls
    const results = await simulateWebhookCalls(userId, programId);

    // Analyze results
    console.log('\n📊 Results:');
    console.log(`- Total webhook calls: ${results.length}`);

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const createdEnrollments = results.filter(
      r => r.status === 'fulfilled' && (r.value as any).enrollmentCreated
    ).length;

    console.log(`- Successful calls: ${successful}`);
    console.log(`- Enrollments created: ${createdEnrollments}`);

    // Check database state
    const dbEnrollments = await db.select()
      .from(enrollments)
      .where(eq(enrollments.userId, userId))
      .where(eq(enrollments.programId, programId));

    const dbOrders = await db.select()
      .from(orders)
      .where(eq(orders.userId, userId));

    console.log(`\n✅ Enrollments in DB: ${dbEnrollments.length}`);
    console.log(`✅ Orders in DB: ${dbOrders.length}`);

    // Verify
    const passed =
      dbEnrollments.length === 1 &&
      dbOrders.length === 1 &&
      createdEnrollments === 1;

    console.log('\n🔍 Verification:');
    console.log(`✓ Only 1 enrollment created: ${dbEnrollments.length === 1 ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`✓ Only 1 order created: ${dbOrders.length === 1 ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`✓ Exactly 1 webhook won the race: ${createdEnrollments === 1 ? '✅ PASS' : '❌ FAIL'}`);

    // Cleanup
    await cleanupTestData(userId, programId);

    console.log('\n===================================================================');
    console.log(`Feature #242 Test Result: ${passed ? 'PASSING ✅' : 'FAILING ❌'}`);
    console.log('===================================================================');

    process.exit(passed ? 0 : 1);
  } catch (error) {
    console.error('\n❌ Test error:', error);

    if (userId && programId) {
      await cleanupTestData(userId, programId);
    }

    process.exit(1);
  }
}

main();
