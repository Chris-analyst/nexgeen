import { config } from 'dotenv';
config();
import { db } from './lib/db/drizzle';
import { users, programs, orders, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcryptjs';

/**
 * Feature #166: Order history preservation on refund
 *
 * Creates test data for refund flow testing:
 * 1. Test user
 * 2. Test program
 * 3. Test order (completed)
 * 4. Test enrollment (active)
 */

async function createTestData166() {
  const TEST_EMAIL = 'test-refund-166@example.com';
  const TEST_PROGRAM_TITLE = 'TEST_REFUND_166 - Test Program for Refund';

  console.log('='.repeat(70));
  console.log('Feature #166: Creating test data for refund flow');
  console.log('='.repeat(70));

  try {
    // Step 1: Create test user
    console.log('\n✓ Step 1: Creating test user...');
    const passwordHash = await hash('TestPassword123!', 10);
    const [newUser] = await db.insert(users).values({
      email: TEST_EMAIL,
      name: 'Test Refund 166',
      passwordHash,
      role: 'student',
      emailVerified: true,
    }).returning();

    console.log(`  ✅ User created: ${newUser.email}`);
    console.log(`  ✅ User ID: ${newUser.id}`);

    // Step 2: Create test program
    console.log('\n✓ Step 2: Creating test program...');
    const [newProgram] = await db.insert(programs).values({
      title: TEST_PROGRAM_TITLE,
      description: 'Test program for refund flow testing',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: true,
      isFeatured: false,
      whatsIncluded: ['Test content'],
    }).returning();

    console.log(`  ✅ Program created: ${newProgram.title}`);
    console.log(`  ✅ Program ID: ${newProgram.id}`);

    // Step 3: Create test order (completed)
    console.log('\n✓ Step 3: Creating test order (completed)...');
    const [newOrder] = await db.insert(orders).values({
      userId: newUser.id,
      programId: newProgram.id,
      amount: '99.99',
      currency: 'USD',
      stripePaymentIntentId: `pi_test_refund_166_${Date.now()}`,
      status: 'completed',
    }).returning();

    console.log(`  ✅ Order created: ${newOrder.id}`);
    console.log(`  ✅ Order status: ${newOrder.status}`);
    console.log(`  ✅ Order amount: $${newOrder.amount}`);

    // Step 4: Create test enrollment (active)
    console.log('\n✓ Step 4: Creating test enrollment (active)...');
    const [newEnrollment] = await db.insert(enrollments).values({
      userId: newUser.id,
      programId: newProgram.id,
      status: 'active',
      progressPercentage: 0,
    }).returning();

    console.log(`  ✅ Enrollment created: ${newEnrollment.id}`);
    console.log(`  ✅ Enrollment status: ${newEnrollment.status}`);
    console.log(`  ✅ Progress: ${newEnrollment.progressPercentage}%`);

    console.log('\n' + '='.repeat(70));
    console.log('TEST DATA CREATION SUMMARY');
    console.log('='.repeat(70));
    console.log('✅ Test user created');
    console.log('✅ Test program created');
    console.log('✅ Test order created (status: completed)');
    console.log('✅ Test enrollment created (status: active)');
    console.log('\nNEXT STEPS:');
    console.log('1. Simulate refund: change order status to "refunded"');
    console.log('2. Cancel enrollment: change status to "cancelled"');
    console.log('3. Verify both records are preserved in database');
    console.log('4. Verify order history shows refunded order');
    console.log('='.repeat(70));

    // Output IDs for reference
    console.log('\n📋 TEST DATA IDs (save for cleanup):');
    console.log(`USER_ID: ${newUser.id}`);
    console.log(`PROGRAM_ID: ${newProgram.id}`);
    console.log(`ORDER_ID: ${newOrder.id}`);
    console.log(`ENROLLMENT_ID: ${newEnrollment.id}`);

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error creating test data:', error);
    process.exit(1);
  }
}

createTestData166();
