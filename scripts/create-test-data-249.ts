import { db } from './lib/db/drizzle';
import { users, programs, orders } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestData() {
  console.log('Creating test data for Feature #249...');

  // Create admin user
  const adminPassword = await hash('admin123', 10);
  const adminResult = await db.insert(users).values({
    email: 'admin-249@example.com',
    passwordHash: adminPassword,
    role: 'admin',
    name: 'Admin User 249',
    emailVerified: true,
  }).onConflictDoNothing().returning();

  const admin = adminResult[0];
  console.log('✅ Created admin:', admin.email);

  // Create test program
  const programResult = await db.insert(programs).values({
    title: 'Test Sales Program 249',
    description: 'A program for testing sales export',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true,
  }).onConflictDoNothing().returning();

  const program = programResult[0];
  console.log('✅ Created program:', program.title);

  // Create test orders with different statuses and dates
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);

  // Create completed orders
  for (let i = 0; i < 5; i++) {
    const orderDate = new Date(thirtyDaysAgo);
    orderDate.setDate(thirtyDaysAgo.getDate() + i * 5);

    await db.insert(orders).values({
      userId: admin.id,
      programId: program.id,
      amount: (99.99 + i * 10).toFixed(2),
      currency: 'USD',
      status: 'completed',
      createdAt: orderDate,
      stripePaymentIntentId: `pi_test_249_completed_${i}`,
    }).onConflictDoNothing();
  }
  console.log('✅ Created 5 completed orders');

  // Create pending orders
  for (let i = 0; i < 2; i++) {
    const orderDate = new Date(thirtyDaysAgo);
    orderDate.setDate(thirtyDaysAgo.getDate() + i * 10);

    await db.insert(orders).values({
      userId: admin.id,
      programId: program.id,
      amount: '99.99',
      currency: 'USD',
      status: 'pending',
      createdAt: orderDate,
    }).onConflictDoNothing();
  }
  console.log('✅ Created 2 pending orders');

  // Create failed orders
  for (let i = 0; i < 1; i++) {
    const orderDate = new Date(thirtyDaysAgo);
    orderDate.setDate(thirtyDaysAgo.getDate() + 3);

    await db.insert(orders).values({
      userId: admin.id,
      programId: program.id,
      amount: '99.99',
      currency: 'USD',
      status: 'failed',
      createdAt: orderDate,
    }).onConflictDoNothing();
  }
  console.log('✅ Created 1 failed order');

  console.log('\n✅ Test data created successfully!');
  console.log('Admin credentials:', { email: 'admin-249@example.com', password: 'admin123' });
}

createTestData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error creating test data:', error);
    process.exit(1);
  });
