import { db } from '../lib/db/drizzle';
import { users, orders, programs, enrollments } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestData() {
  console.log('Creating test data for Feature #95: Refund flow...\n');

  // Create test student
  const email = `feature95_student_${Date.now()}@test.com`;
  const passwordHash = await bcrypt.hash('test123', 10);

  const [user] = await db.insert(users).values({
    name: 'Feature 95 Test Student',
    email,
    passwordHash,
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✓ Created student:', email);
  console.log('  Password: test123');

  // Get a published program
  const program = await db.query.programs.findFirst({
    where: eq(programs.isPublished, true),
  });

  if (!program) {
    console.error('\n❌ No published program found. Please create one first.');
    process.exit(1);
  }

  console.log('\n✓ Found program:', program.title);

  // Create a completed order (required for refund)
  const [order] = await db.insert(orders).values({
    userId: user.id,
    programId: program.id,
    amount: program.selfPacedPrice || '99.00',
    currency: 'USD',
    stripePaymentIntentId: `pi_test_${Date.now()}`,
    status: 'completed',
  }).returning();

  console.log('\n✓ Created completed order:', order.id);
  console.log('  Amount:', order.amount, order.currency);
  console.log('  Stripe PI:', order.stripePaymentIntentId);

  // Create enrollment
  const [enrollment] = await db.insert(enrollments).values({
    userId: user.id,
    programId: program.id,
    status: 'active',
  }).returning();

  console.log('\n✓ Created enrollment:', enrollment.id);

  console.log('\n✅ Test data created successfully!');
  console.log('\nYou can now login and test the refund flow.');
  console.log('Go to: http://localhost:3001/login');
  console.log(`Email: ${email}`);
  console.log('Password: test123');
  console.log('\nThen navigate to your order history and click "Request Refund"');
}

createTestData().catch(console.error);
