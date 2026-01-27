import { db } from '../lib/db/drizzle';
import { orders, users, programs } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestUserAndOrder() {
  const testEmail = 'feature_74_test@example.com';
  const testPassword = 'password123';

  // Check if user exists
  const existingUser = await db.select().from(users).where(eq(users.email, testEmail)).limit(1);

  let userId;
  if (existingUser.length > 0) {
    userId = existingUser[0].id;
    console.log('✅ Using existing test user:', testEmail);
  } else {
    // Create new user
    const hashedPassword = await bcrypt.hash(testPassword, 10);
    const [newUser] = await db.insert(users).values({
      email: testEmail,
      passwordHash: hashedPassword,
      name: 'Feature 74 Test User',
      role: 'student',
      emailVerified: true,
    }).returning();

    userId = newUser.id;
    console.log('✅ Created new test user:', testEmail);
  }

  // Get a program to associate with the order
  const [program] = await db.select().from(programs).limit(1);

  if (!program) {
    console.log('❌ No programs found in database');
    process.exit(1);
  }

  console.log('✅ Using program:', program.title);

  // Check if order already exists for this user
  const existingOrders = await db.select().from(orders).where(eq(orders.userId, userId));

  if (existingOrders.length > 0) {
    console.log('ℹ️  User already has', existingOrders.length, 'order(s)');
    console.log('Most recent order:');
    console.log('  - Order ID:', existingOrders[0].id);
    console.log('  - Amount:', existingOrders[0].amount, existingOrders[0].currency);
    console.log('  - Status:', existingOrders[0].status);
    console.log('  - Stripe Payment Intent:', existingOrders[0].stripePaymentIntentId);
  } else {
    // Create a test order
    const testPaymentIntentId = 'pi_test_feature_74_' + Date.now();
    const [newOrder] = await db.insert(orders).values({
      userId: userId,
      programId: program.id,
      amount: '149.00',
      currency: 'USD',
      stripePaymentIntentId: testPaymentIntentId,
      status: 'completed',
    }).returning();

    console.log('✅ Created test order:');
    console.log('  - Order ID:', newOrder.id);
    console.log('  - Amount:', newOrder.amount, newOrder.currency);
    console.log('  - Status:', newOrder.status);
    console.log('  - Stripe Payment Intent:', newOrder.stripePaymentIntentId);
  }

  console.log('\n=== Test Data Ready ===');
  console.log('Login credentials:');
  console.log('  Email:', testEmail);
  console.log('  Password:', testPassword);
  console.log('\nYou can now login and navigate to /dashboard to see the Order History tab');
}

createTestUserAndOrder()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
