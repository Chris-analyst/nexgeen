import { db } from '../lib/db/drizzle.js';
import { users, orders, programs, enrollments } from '../lib/db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const email = `feature95_test_${Date.now()}@test.com`;
const passwordHash = await bcrypt.hash('test123', 10);

console.log('Creating test data for refund flow...\n');

// Create student
const [user] = await db.insert(users).values({
  name: 'Feature 95 Test',
  email,
  passwordHash,
  role: 'student',
  emailVerified: true,
}).returning();

console.log('Student created:', email);

// Get a program
const program = await db.query.programs.findFirst({
  where: eq(programs.isPublished, true),
});

if (!program) {
  console.error('No published program found!');
  process.exit(1);
}

// Create completed order
const [order] = await db.insert(orders).values({
  userId: user.id,
  programId: program.id,
  amount: '99.00',
  currency: 'USD',
  stripePaymentIntentId: `pi_test_${Date.now()}`,
  status: 'completed',
}).returning();

console.log('Order created:', order.id);
console.log('Program:', program.title);
console.log('Amount: $99.00');
console.log('\nLogin at: http://localhost:3001/login');
console.log('Email:', email);
console.log('Password: test123');
