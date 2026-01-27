import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature110() {
  console.log('='.repeat(80));
  console.log('FEATURE #110: Database Record Verification');
  console.log('='.repeat(80));

  const testEmail = 'test_feature_110_1769543@example.com';

  // Step 1: Find the test user
  console.log('\n🔍 Step 1: Finding test user...');
  const [testUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail))
    .limit(1);

  if (!testUser) {
    console.error('❌ Test user not found:', testEmail);
    return false;
  }

  console.log('✅ User found:', { id: testUser.id, email: testUser.email, name: testUser.name });

  // Step 2: Get the candidate profile
  console.log('\n🔍 Step 2: Retrieving candidate profile from database...');
  const [profile] = await db
    .select()
    .from(candidateProfiles)
    .where(eq(candidateProfiles.userId, testUser.id))
    .limit(1);

  if (!profile) {
    console.error('❌ Candidate profile not found for user:', testUser.id);
    return false;
  }

  console.log('✅ Profile found in database');
  console.log('\n📋 Database Record:');
  console.log(JSON.stringify(profile, null, 2));

  // Step 3: Verify each field
  console.log('\n🔍 Step 3: Verifying field values...');

  const expectedValues = {
    phone: '+1-555-0102',
    location: 'Test City, Feature 110',
    employmentType: 'full_time',
    availabilityStatus: 'available',
    about: 'Test profile for Feature 110 verification - checking database record creation',
    skills: ['JavaScript', 'React', 'TypeScript'],
    isStudent: true,
    isGraduate: false,
    visibility: 'public'
  };

  const verificationResults: Array<{field: string, expected: any, actual: any, match: boolean}> = [];

  // Verify each field
  for (const [field, expected] of Object.entries(expectedValues)) {
    const actual = profile[field as keyof typeof profile];
    const match = JSON.stringify(expected) === JSON.stringify(actual);
    const icon = match ? '✅' : '❌';

    console.log(`${icon} ${field}:`);
    console.log(`   Expected: ${JSON.stringify(expected)}`);
    console.log(`   Actual:   ${JSON.stringify(actual)}`);

    verificationResults.push({ field, expected, actual, match });
  }

  // Step 4: Verify skills array is correctly parsed
  console.log('\n🔍 Step 4: Verifying skills array...');
  const skillsMatch = Array.isArray(profile.skills) &&
    profile.skills.length === expectedValues.skills.length &&
    expectedValues.skills.every(skill => profile.skills.includes(skill));

  if (skillsMatch) {
    console.log('✅ Skills array correctly stored:', profile.skills);
  } else {
    console.log('❌ Skills array mismatch!');
    console.log('Expected:', expectedValues.skills);
    console.log('Actual:', profile.skills);
  }

  // Step 5: Verify JSON fields (experience, education) have correct defaults
  console.log('\n🔍 Step 5: Verifying JSON field defaults...');
  const experienceMatch = Array.isArray(profile.experience) && profile.experience.length === 0;
  const educationMatch = Array.isArray(profile.education) && profile.education.length === 0;

  if (experienceMatch && educationMatch) {
    console.log('✅ JSON fields have correct empty array defaults:');
    console.log('   experience:', profile.experience);
    console.log('   education:', profile.education);
  } else {
    console.log('❌ JSON fields do not have correct defaults!');
    console.log('experience:', profile.experience);
    console.log('education:', profile.education);
  }

  // Step 6: Verify userId foreign key
  console.log('\n🔍 Step 6: Verifying userId foreign key...');
  if (profile.userId === testUser.id) {
    console.log('✅ userId correctly set:', profile.userId);
  } else {
    console.log('❌ userId mismatch!');
    console.log('Expected:', testUser.id);
    console.log('Actual:', profile.userId);
  }

  // Step 7: Verify timestamps
  console.log('\n🔍 Step 7: Verifying timestamps...');
  if (profile.createdAt && profile.updatedAt) {
    console.log('✅ Timestamps set correctly:');
    console.log('   createdAt:', profile.createdAt.toISOString());
    console.log('   updatedAt:', profile.updatedAt.toISOString());
  } else {
    console.log('❌ Timestamps not set correctly!');
  }

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('VERIFICATION SUMMARY');
  console.log('='.repeat(80));

  const allMatch = verificationResults.every(r => r.match) && skillsMatch && experienceMatch && educationMatch;

  if (allMatch) {
    console.log('✅ Feature #110: PASSING');
    console.log('All database records correctly match submitted form data');
    console.log('\nTest User:', testEmail);
    console.log('Profile ID:', profile.id);
    console.log('User ID:', testUser.id);
    console.log('\nCleanup SQL:');
    console.log(`  DELETE FROM candidate_profiles WHERE user_id = '${testUser.id}';`);
    console.log(`  DELETE FROM users WHERE id = '${testUser.id}';`);
    return true;
  } else {
    console.log('❌ Feature #110: FAILING');
    console.log('Some database records do not match submitted form data');
    console.log('\nFailed fields:');
    verificationResults.filter(r => !r.match).forEach(r => {
      console.log(`  - ${r.field}`);
      console.log(`    Expected: ${JSON.stringify(r.expected)}`);
      console.log(`    Actual:   ${JSON.stringify(r.actual)}`);
    });
    return false;
  }
}

// Run the verification
verifyFeature110()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Verification error:', error);
    process.exit(1);
  });
