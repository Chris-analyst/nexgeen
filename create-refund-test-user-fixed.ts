import { db } from './lib/db/drizzle';
import { users, orders, programs, enrollments } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  const timestamp = Date.now();
  const email = `feature95_test_${timestamp}@test.com`;
  const passwordHash = await bcrypt.hash('test12345', 10);

  // Create user
  const [user] = await db.insert(users).values({
    name: 'Feature 95 Test Student',
    email,
    passwordHash,
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✅ Created test user:', email);
  console.log('   Password: test12345');
  console.log('   User ID:', user.id);

  // Get a published program
  const program = await db.query.programs.findFirst({
    where: eq(programs.isPublished, true),
  });

  if (!program) {
    console.error('❌ No published program found!');
    return;
  }

  console.log('✅ Found program:', program.title);

  // Create completed order
  const [order] = await db.insert(orders).values({
    userId: user.id,
    programId: program.id,
    amount: '99.00',
    currency: 'USD',
    stripePaymentIntentId: `pi_test_${timestamp}`,
    status: 'completed',
  }).returning();

  console.log('✅ Created completed order:', order.id);
  console.log('   Amount: $99.00');

  // Create enrollment
  const [enrollment] = await db.insert(enrollments).values({
    userId: user.id,
    programId: program.id,
    status: 'active',
    progressPercentage: 25,
  }).returning();

  console.log('✅ Created enrollment:', enrollment.id);
  console.log('   Progress: 25%');

  console.log('\n📝 Login credentials:');
  console.log(`   Email: ${email}`);
  console.log('   Password: test12345');
}

createTestUser().catch(console.error);
