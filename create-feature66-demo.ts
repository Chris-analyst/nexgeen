import { db } from './lib/db/drizzle';
import { users, programs, enrollments } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createFeature66Demo() {
  const timestamp = Date.now();
  const email = `feature66-demo-${timestamp}@nexgeen.test`;

  console.log('Creating Feature #66 demo user...');

  // 1. Create test user
  const hashedPassword = await bcrypt.hash('demo123', 10);
  const [user] = await db.insert(users).values({
    name: 'Feature 66 Demo User',
    email: email,
    passwordHash: hashedPassword,
    role: 'student',
  }).returning();

  console.log('✅ User created:', email);
  console.log('   Password: demo123');

  // 2. Get first available program
  const [program] = await db.select().from(programs).limit(1);

  if (!program) {
    console.log('❌ No programs found');
    process.exit(1);
  }

  console.log('\n✅ Program found:', program.id);

  // 3. Create enrollment (simulating what happens after Stripe payment)
  const [enrollment] = await db.insert(enrollments).values({
    userId: user.id,
    programId: program.id,
    status: 'active',
    progressPercentage: 0,
    enrolledAt: new Date(),
  }).returning();

  console.log('\n✅ Enrollment created (simulating post-payment state)');
  console.log('   Enrollment ID:', enrollment.id);
  console.log('   Status:', enrollment.status);
  console.log('   Enrolled At:', enrollment.enrolledAt);

  console.log('\n=== Feature #66 Demo Ready ===');
  console.log('You can now login and verify enrollment persistence:');
  console.log(`   Email: ${email}`);
  console.log(`   Password: demo123`);
  console.log(`   Dashboard: http://localhost:3000/dashboard`);

  process.exit(0);
}

createFeature66Demo().catch(console.error);
