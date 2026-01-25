import { db } from '@/lib/db/drizzle';
import { users, programs, enrollments } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';

async function createTestData() {
  const timestamp = Date.now();

  // 1. Create test user
  const passwordHash = await hashPassword('Test1234!');
  const [user] = await db.insert(users).values({
    email: `feature153_${timestamp}@test.com`,
    passwordHash: passwordHash,
    name: `Feature 153 Test User`,
    role: 'student',
  }).returning();

  console.log('✅ Created user:', user.id);

  // 2. Create test program
  const [program] = await db.insert(programs).values({
    title: `Feature 153 Test Program ${timestamp}`,
    description: 'Test program for duplicate enrollment prevention',
    self_paced_price: '99.00',
    instructor_led_price: '199.00',
    type: 'self_paced',
    is_published: true,
    is_featured: false,
    whats_included: ['Video lessons', 'Projects', 'Certificate'],
  }).returning();

  console.log('✅ Created program:', program.id);

  // 3. Create enrollment for this user + program
  const [enrollment] = await db.insert(enrollments).values({
    userId: user.id,
    programId: program.id,
    status: 'active',
    progressPercentage: 0,
    enrolledAt: new Date(),
  }).returning();

  console.log('✅ Created enrollment:', enrollment.id);
  console.log('\nTest data created:');
  console.log('User email:', user.email);
  console.log('Program ID:', program.id);
  console.log('Enrollment ID:', enrollment.id);
  console.log('\nThis user is NOW enrolled in the program.');
  console.log('Attempting to purchase the same program should fail with "Already enrolled" error.');
}

createTestData().catch(console.error);
