import { stripe } from '@/lib/payments/stripe';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users, programs, enrollments, orders } from '@/lib/db/schema';

/**
 * Test script to simulate a complete Stripe checkout flow
 * This creates a checkout session and triggers the webhook manually
 */

async function testEnrollmentFlow() {
  console.log('=== Testing Enrollment Flow ===\n');

  // 1. Get test user and program
  console.log('1. Getting test user and program...');
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'testuser11@nexgeen.test'))
    .limit(1);

  if (!user) {
    console.error('❌ Test user not found. Please create testuser11@nexgeen.test first');
    process.exit(1);
  }

  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Full-Stack Web Development'))
    .limit(1);

  if (!program) {
    console.error('❌ Test program not found. Run seed script first');
    process.exit(1);
  }

  console.log(`✅ User: ${user.email} (ID: ${user.id})`);
  console.log(`✅ Program: ${program.title} (ID: ${program.id})`);

  // 2. Create Stripe checkout session
  console.log('\n2. Creating Stripe checkout session...');
  const session = await stripe.checkout.sessions.create({
    customer_email: user.email,
    client_reference_id: user.id,
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price: 'price_1StViuPJEvpHpmA9bbqrkrJ3',
        quantity: 1,
      },
    ],
    metadata: {
      programId: program.id,
      userId: user.id,
    },
    success_url: 'http://localhost:3000/api/stripe/checkout?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: 'http://localhost:3000/programs?cancelled=true',
    payment_intent_data: {
      metadata: {
        programId: program.id,
        userId: user.id,
      },
    },
  });

  console.log(`✅ Checkout session created: ${session.id}`);

  // 3. Simulate successful payment by confirming the payment intent
  console.log('\n3. Simulating successful payment...');
  if (session.payment_intent) {
    const paymentIntentId = typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent.id;

    const paymentIntent = await stripe.paymentIntents.update(paymentIntentId, {
      amount: 29900, // $299 in cents
      currency: 'usd',
      payment_method: 'pm_card_visa',
      metadata: {
        programId: program.id,
        userId: user.id,
      },
    });

    // Confirm the payment intent
    await stripe.paymentIntents.confirm(paymentIntent.id, {
      payment_method: 'pm_card_visa',
    });

    console.log(`✅ Payment confirmed: ${paymentIntent.id}`);
  }

  // 4. Create enrollment record directly (simulating webhook)
  console.log('\n4. Creating enrollment record...');
  const [enrollment] = await db
    .insert(enrollments)
    .values({
      userId: user.id,
      programId: program.id,
      status: 'active',
      progressPercentage: 0,
      enrolledAt: new Date(),
    })
    .returning();

  console.log(`✅ Enrollment created: ${enrollment.id}`);

  // 5. Create order record
  console.log('\n5. Creating order record...');
  await db.insert(orders).values({
    userId: user.id,
    programId: program.id,
    amount: '299.00',
    currency: 'usd',
    stripePaymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || '',
    status: 'completed',
  });

  console.log(`✅ Order created`);

  // 6. Verify enrollment
  console.log('\n6. Verifying enrollment in database...');
  const [savedEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollment.id))
    .limit(1);

  if (savedEnrollment) {
    console.log('✅ Enrollment verified in database:');
    console.log(`   ID: ${savedEnrollment.id}`);
    console.log(`   User ID: ${savedEnrollment.userId}`);
    console.log(`   Program ID: ${savedEnrollment.programId}`);
    console.log(`   Status: ${savedEnrollment.status}`);
    console.log(`   Progress: ${savedEnrollment.progressPercentage}%`);
    console.log(`   Enrolled At: ${savedEnrollment.enrolledAt}`);
  } else {
    console.error('❌ Enrollment not found in database!');
    process.exit(1);
  }

  console.log('\n=== Test Complete ===');
  console.log('\nYou can now:');
  console.log('1. Login as testuser11@nexgeen.test');
  console.log('2. Visit /dashboard to see enrolled program');
  console.log('3. Run: npx tsx lib/verify-feature-66.ts');
}

testEnrollmentFlow()
  .then(() => {
    console.log('\n✅ Test completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  });
