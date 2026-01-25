/**
 * Test Feature #153: Concurrent enrollment prevention
 *
 * This script tests the duplicate enrollment check by calling
 * the createProgramCheckoutSession function directly.
 */

import { createProgramCheckoutSession } from '@/lib/payments/stripe';
import { getUserByEmail } from '@/lib/db/queries';

async function testDuplicateEnrollment() {
  console.log('=== Feature #153 Test: Concurrent Enrollment Prevention ===\n');

  // Get the test user
  const user = await getUserByEmail('feature153_1769363502443@test.com');

  if (!user) {
    throw new Error('Test user not found');
  }

  console.log('Test User:', user.email);
  console.log('User ID:', user.id);

  // Test program ID (from our test data creation)
  const programId = '940700e0-36d7-4683-9844-38a7332da028';
  const priceId = 'price_1StViuPJEvpHpmA9bbqrkrJ3';

  console.log('\nAttempting to create checkout session for already-enrolled program...');
  console.log('Program ID:', programId);
  console.log('Price ID:', priceId);

  try {
    // This should throw an error because the user is already enrolled
    const checkoutUrl = await createProgramCheckoutSession({
      programId,
      priceId,
    });

    console.log('\n❌ TEST FAILED: Checkout session created!');
    console.log('Checkout URL:', checkoutUrl);
    console.log('This should NOT have happened - user is already enrolled!');

    process.exit(1);
  } catch (error) {
    if (error instanceof Error && error.message === 'You are already enrolled in this program') {
      console.log('\n✅ TEST PASSED: Error thrown as expected');
      console.log('Error message:', error.message);
      console.log('\nFeature #153 Status: PASSING ✅');
      process.exit(0);
    } else {
      console.log('\n❌ TEST FAILED: Wrong error thrown');
      console.log('Expected: "You are already enrolled in this program"');
      console.log('Got:', error);
      process.exit(1);
    }
  }
}

// Mock getUser for testing
async function getUserByEmail(email: string) {
  const { db } = await import('@/lib/db/drizzle');
  const { users } = await import('@/lib/db/schema');
  const { eq } = await import('drizzle-orm');

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return user;
}

testDuplicateEnrollment().catch(console.error);
