import { db } from './lib/db/drizzle';
import { users, programs } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createTestData() {
  console.log('Creating test data for Feature #162 regression test...');

  // Create a test program
  const [program] = await db.insert(programs).values({
    title: 'Test Program for Deletion 162',
    description: 'This is a test program to verify statistics update on deletion',
    category: 'Software Development',
    level: 'Beginner',
    duration: 40,
    price: 29900,
    instructor: 'Test Instructor',
    objectives: ['Test objective 1', 'Test objective 2'],
    targetAudience: 'Test audience',
    prerequisites: 'None',
    status: 'draft',
    selfPaced: true
  }).returning();

  console.log('✅ Created test program:', program.id);

  // Create a test user
  const hashedPassword = await bcrypt.hash('test123', 10);

  const [user] = await db.insert(users).values({
    email: 'testuser162@example.com',
    passwordHash: hashedPassword,
    name: 'Test User 162',
    role: 'student'
  }).returning();

  console.log('✅ Created test user:', user.id);
  console.log('\nTest data ready for deletion test:');
  console.log('- Program ID:', program.id);
  console.log('- User ID:', user.id);

  process.exit(0);
}

createTestData().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
