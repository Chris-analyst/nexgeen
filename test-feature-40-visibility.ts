import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { verifyToken } from './lib/auth/jwt';

async function testFeature40Visibility() {
  console.log('Testing Feature #40: Candidate Profile Visibility Settings');
  console.log('=========================================================\n');

  // Step 1: Check existing candidates with different visibility settings
  console.log('Step 1: Checking existing candidates by visibility...\n');

  const publicCandidates = await db
    .select({ count: sql`count(*)::int` })
    .from(candidateProfiles)
    .where(eq(candidateProfiles.visibility, 'public'));

  const privateCandidates = await db
    .select({ count: sql`count(*)::int` })
    .from(candidateProfiles)
    .where(eq(candidateProfiles.visibility, 'private'));

  const employersOnlyCandidates = await db
    .select({ count: sql`count(*)::int` })
    .from(candidateProfiles)
    .where(eq(candidateProfiles.visibility, 'employers_only'));

  console.log(`Public candidates: ${publicCandidates[0].count}`);
  console.log(`Private candidates: ${privateCandidates[0].count}`);
  console.log(`Employers-only candidates: ${employersOnlyCandidates[0].count}`);

  // Step 2: Create a test candidate with employers_only visibility
  console.log('\nStep 2: Creating test candidate with employers_only visibility...');

  const testUserId = crypto.randomUUID();

  // Create test user
  await db.insert(users).values({
    id: testUserId,
    email: 'feature40-regression-test@example.com',
    passwordHash: await hash('test123', 10),
    name: 'Feature 40 Regression Test',
    role: 'student',
  });

  // Create candidate profile with employers_only visibility
  await db.insert(candidateProfiles).values({
    userId: testUserId,
    visibility: 'employers_only',
    location: 'Test City, TX',
    skills: ['JavaScript', 'React', 'Node.js'],
    experience: [{ company: 'Test Corp', role: 'Developer', duration: '2 years' }],
    education: [{ school: 'Test University', degree: 'BS CS', year: '2020' }],
    employmentType: 'full_time',
    availabilityStatus: 'available',
    isStudent: true,
    isGraduate: false,
  });

  console.log(`✅ Created test candidate: ${testUserId}`);
  console.log(`   Visibility: employers_only`);

  // Step 3: Query the candidates API endpoint
  console.log('\nStep 3: Testing API endpoint /api/candidates...\n');

  const apiResponse = await fetch('http://localhost:3000/api/candidates');
  const data = await apiResponse.json();

  console.log(`API returned ${data.candidates.length} candidates`);
  console.log(`Total count: ${data.pagination.totalCount}`);

  // Step 4: Check if our test candidate is in the results
  const testCandidateFound = data.candidates.some(
    (c: any) => c.id === testUserId || c.email.includes('feature40-regression-test')
  );

  console.log('\nStep 4: Verification Results');
  console.log('===========================');

  if (testCandidateFound) {
    console.log('✅ REGRESSION NOT DETECTED: employers_only profile IS visible');
    console.log('   The API filter is working correctly.');
  } else {
    console.log('❌ REGRESSION DETECTED: employers_only profile is NOT visible');
    console.log('   Expected: employers_only profiles should be shown to everyone');
    console.log('   (because there is no separate employer role yet)');
    console.log('   Actual: employers_only profiles are being filtered out');
    console.log('\n   FIX REQUIRED: Change API filter from:');
    console.log('     visibility = \'public\'');
    console.log('   To:');
    console.log('     visibility IN (\'public\', \'employers_only\')');
  }

  // Cleanup
  console.log('\nStep 5: Cleaning up test data...');
  await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, testUserId));
  await db.delete(users).where(eq(users.id, testUserId));
  console.log('✅ Test data cleaned up');

  console.log('\n=========================================================');
  console.log('Test complete!');
}

// Import required functions
import { eq } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import { hash } from 'bcryptjs';

testFeature40Visibility().catch(console.error);
