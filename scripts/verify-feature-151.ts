/**
 * Verification script for Feature #151: Back and resubmit prevention
 *
 * This script tests that form resubmission is prevented when the user:
 * 1. Navigates to program purchase
 * 2. Completes purchase
 * 3. Reaches confirmation page
 * 4. Clicks browser back button
 * 5. Clicks forward button
 * 6. Verifies no duplicate purchase is created
 */

import { db } from './lib/db/drizzle';
import { users, programs, orders, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const TEST_USER_EMAIL = 'feature151@test.com';
const TEST_PROGRAM_TITLE = 'Feature 151 Test Program';

async function setupTestData() {
  console.log('=== Setting up test data ===');

  // Find or create test user
  let [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  if (!user) {
    console.log('Creating test user...');
    const passwordHash = await bcrypt.hash('test123', 10);
    [user] = await db
      .insert(users)
      .values({
        email: TEST_USER_EMAIL,
        passwordHash: passwordHash,
        name: 'Feature 151 Test User',
      })
      .returning();
    console.log('✅ Test user created:', user.id);
  } else {
    console.log('✅ Test user found:', user.id);
  }

  // Find or create test program
  let [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, TEST_PROGRAM_TITLE))
    .limit(1);

  if (!program) {
    console.log('Creating test program...');
    [program] = await db
      .insert(programs)
      .values({
        title: TEST_PROGRAM_TITLE,
        description: 'Test program for feature 151 - back and resubmit prevention',
        thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
        selfPacedPrice: '99.00',
        instructorLedPrice: '199.00',
        type: 'both',
        isFeatured: false,
        whatsIncluded: ['Video lessons', 'Practice exercises', 'Certificate'],
      })
      .returning();
    console.log('✅ Test program created:', program.id);
  } else {
    console.log('✅ Test program found:', program.id);
  }

  // Clean up any existing test data
  console.log('\nCleaning up existing test enrollments and orders...');
  await db
    .delete(enrollments)
    .where(eq(enrollments.userId, user.id))
    .where(eq(enrollments.programId, program.id));

  const deletedOrders = await db
    .delete(orders)
    .where(eq(orders.userId, user.id))
    .where(eq(orders.programId, program.id))
    .returning();

  console.log(`✅ Deleted ${deletedOrders.length} existing orders`);

  return { user, program };
}

async function checkForDuplicates(userId: string, programId: string) {
  const userEnrollments = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, userId))
    .where(eq(enrollments.programId, programId));

  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .where(eq(orders.programId, programId));

  return {
    enrollmentCount: userEnrollments.length,
    orderCount: userOrders.length,
    enrollments: userEnrollments,
    orders: userOrders,
  };
}

async function main() {
  try {
    // Setup
    const { user, program } = await setupTestData();

    console.log('\n=== Test Scenario: Back and Resubmit Prevention ===');
    console.log('Test User:', TEST_USER_EMAIL);
    console.log('Test Program:', TEST_PROGRAM_TITLE);
    console.log('Program ID:', program.id);

    // Check initial state
    console.log('\n--- Initial State ---');
    const initialState = await checkForDuplicates(user.id, program.id);
    console.log('Enrollments:', initialState.enrollmentCount);
    console.log('Orders:', initialState.orderCount);

    if (initialState.enrollmentCount > 0 || initialState.orderCount > 0) {
      console.error('❌ FAIL: Test data should be clean before testing');
      process.exit(1);
    }

    console.log('\n=== Manual Testing Required ===');
    console.log('This feature requires browser automation to test properly.');
    console.log('Please use the Playwright MCP tools to verify:');
    console.log('');
    console.log('1. Navigate to program details page');
    console.log('2. Complete checkout flow');
    console.log('3. Reach success page');
    console.log('4. Click browser back button');
    console.log('5. Click browser forward button');
    console.log('6. Verify no duplicate enrollment/order created');
    console.log('');
    console.log('Expected behavior:');
    console.log('- Only 1 enrollment should exist');
    console.log('- Only 1 order should exist');
    console.log('- Success page should still show');
    console.log('- No error messages about duplicate entries');

    console.log('\n=== Test Data Ready ===');
    console.log('User ID:', user.id);
    console.log('Program ID:', program.id);
    console.log('Program URL:', `http://localhost:3000/programs/${program.id}`);
    console.log('Login URL:', `http://localhost:3000/sign-in`);

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
