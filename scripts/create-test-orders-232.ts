import { db } from './lib/db/drizzle';
import { orders, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestOrders() {
  console.log('Creating test orders for feature #232...\n');

  // Get or create a test user
  let testUser = await db.query.users.findFirst({
    where: eq(users.email, 'test_orders_232@example.com'),
  });

  if (!testUser) {
    const [newUser] = await db.insert(users).values({
      email: 'test_orders_232@example.com',
      passwordHash: 'dummy_hash',
      name: 'Test Orders User',
      role: 'student',
    }).returning();
    testUser = newUser;
    console.log('✓ Created test user:', testUser.email);
  } else {
    console.log('✓ Using existing test user:', testUser.email);
  }

  // Get or create a test program
  let testProgram = await db.query.programs.findFirst({
    where: eq(programs.title, 'FEATURE_232_TEST_PROGRAM'),
  });

  if (!testProgram) {
    const [newProgram] = await db.insert(programs).values({
      title: 'FEATURE_232_TEST_PROGRAM',
      description: 'Test program for feature #232 - Time-based filtering',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: true,
    }).returning();
    testProgram = newProgram;
    console.log('✓ Created test program:', testProgram.title);
  } else {
    console.log('✓ Using existing test program:', testProgram.title);
  }

  const now = new Date();
  const ordersData = [];

  // 1. Order from today (within last 30 days, last 7 days, today)
  const todayOrder = {
    userId: testUser.id,
    programId: testProgram.id,
    amount: '99.99',
    currency: 'USD',
    status: 'completed' as const,
    createdAt: now,
  };
  ordersData.push({ ...todayOrder, description: 'Today (should appear in all filters)' });

  // 2. Order from 5 days ago (within last 30 days, last 7 days)
  const fiveDaysAgo = new Date(now);
  fiveDaysAgo.setDate(now.getDate() - 5);
  const fiveDaysOrder = {
    userId: testUser.id,
    programId: testProgram.id,
    amount: '149.99',
    currency: 'USD',
    status: 'completed' as const,
    createdAt: fiveDaysAgo,
  };
  ordersData.push({ ...fiveDaysOrder, description: '5 days ago (last 30, last 7)' });

  // 3. Order from 15 days ago (within last 30 days, NOT last 7 days)
  const fifteenDaysAgo = new Date(now);
  fifteenDaysAgo.setDate(now.getDate() - 15);
  const fifteenDaysOrder = {
    userId: testUser.id,
    programId: testProgram.id,
    amount: '199.99',
    currency: 'USD',
    status: 'completed' as const,
    createdAt: fifteenDaysAgo,
  };
  ordersData.push({ ...fifteenDaysOrder, description: '15 days ago (last 30, NOT last 7)' });

  // 4. Order from 35 days ago (NOT within last 30 days, NOT last 7 days)
  const thirtyFiveDaysAgo = new Date(now);
  thirtyFiveDaysAgo.setDate(now.getDate() - 35);
  const thirtyFiveDaysOrder = {
    userId: testUser.id,
    programId: testProgram.id,
    amount: '79.99',
    currency: 'USD',
    status: 'pending' as const,
    createdAt: thirtyFiveDaysAgo,
  };
  ordersData.push({ ...thirtyFiveDaysOrder, description: '35 days ago (NOT in last 30 or last 7)' });

  // 5. Order from 60 days ago (NOT within last 30 days, NOT last 7 days)
  const sixtyDaysAgo = new Date(now);
  sixtyDaysAgo.setDate(now.getDate() - 60);
  const sixtyDaysOrder = {
    userId: testUser.id,
    programId: testProgram.id,
    amount: '59.99',
    currency: 'USD',
    status: 'failed' as const,
    createdAt: sixtyDaysAgo,
  };
  ordersData.push({ ...sixtyDaysOrder, description: '60 days ago (NOT in last 30 or last 7)' });

  // Insert all orders
  console.log('\nInserting test orders:');
  for (const orderData of ordersData) {
    const { description, ...orderValues } = orderData;
    const [order] = await db.insert(orders).values(orderValues).returning();
    console.log(`✓ ${description}`);
    console.log(`  ID: ${order.id}`);
    console.log(`  Created: ${order.createdAt.toISOString()}`);
    console.log(`  Amount: ${order.amount} ${order.currency}`);
    console.log(`  Status: ${order.status}\n`);
  }

  console.log('Test orders created successfully!');
  console.log('\nExpected behavior:');
  console.log('- "Today" filter: 1 order');
  console.log('- "Last 7 days" filter: 2 orders');
  console.log('- "Last 30 days" filter: 3 orders');
  console.log('- "All orders" (no filter): 5 orders');
}

createTestOrders()
  .then(() => {
    console.log('\n✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error:', error);
    process.exit(1);
  });
