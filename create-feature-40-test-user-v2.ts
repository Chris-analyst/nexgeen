import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createFeature40TestUser() {
  const timestamp = Date.now();
  const email = `feature40_test_${timestamp}@test.com`;
  const password = 'test123456';
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log('Creating test user for Feature #40 verification...\n');

  // Create user
  const [user] = await db.insert(users).values({
    name: 'Feature 40 Test User',
    email,
    passwordHash: hashedPassword,
    role: 'student', // Set role to student
  }).returning();

  console.log(`✅ Created user: ${user.id}`);
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);

  // Create candidate profile
  const [profile] = await db.insert(candidateProfiles).values({
    userId: user.id,
    phone: '555-0100',
    location: 'Feature 40 Test City, TX',
    employmentType: 'full_time',
    availabilityStatus: 'available',
    about: 'This is a test candidate for Feature #40 verification - Profile visibility settings',
    skills: ['JavaScript', 'React', 'Feature 40 Test'],
    isStudent: true,
    isGraduate: false,
    visibility: 'public', // Start with public
    experience: [], // Empty array for test
    education: [], // Empty array for test
  }).returning();

  console.log(`\n✅ Created candidate profile: ${profile.id}`);
  console.log(`   Visibility: ${profile.visibility}`);
  console.log(`   Location: ${profile.location}`);

  console.log('\n' + '='.repeat(70));
  console.log('TEST USER CREDENTIALS:');
  console.log('='.repeat(70));
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log('='.repeat(70));

  process.exit(0);
}

createFeature40TestUser().catch(console.error);
