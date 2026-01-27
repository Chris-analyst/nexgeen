import { pgTable, text, serial, timestamp } from 'drizzle-orm/pg-core';

// This script verifies Feature #110: Form submission creates correct database records

interface TestUserData {
  email: string;
  password: string;
  name: string;
}

interface ProfileData {
  phone: string | null;
  location: string | null;
  employmentType: string;
  availabilityStatus: string;
  about: string | null;
  skills: string[];
  portfolioUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  isStudent: boolean;
  isGraduate: boolean;
  visibility: string;
}

// Generate unique test data
const testTimestamp = Date.now();
const testUser: TestUserData = {
  email: `test_feature_110_${testTimestamp}@example.com`,
  password: 'TestPassword123!',
  name: `Test User 110 ${testTimestamp}`
};

const testProfileData: ProfileData = {
  phone: '+1-555-0102',
  location: 'Austin, TX',
  employmentType: 'full_time',
  availabilityStatus: 'available',
  about: 'Test profile for Feature #110 verification',
  skills: ['JavaScript', 'React', 'TypeScript', 'Node.js'],
  portfolioUrl: 'https://portfolio-110.example.com',
  githubUrl: 'https://github.com/test-110',
  linkedinUrl: 'https://linkedin.com/in/test-110',
  isStudent: true,
  isGraduate: false,
  visibility: 'public'
};

async function testFeature110() {
  console.log('='.repeat(80));
  console.log('FEATURE #110: Form submission creates correct database records');
  console.log('='.repeat(80));

  // Step 1: Register test user
  console.log('\n📝 Step 1: Register test user...');
  const registerResponse = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testUser)
  });

  if (!registerResponse.ok) {
    const error = await registerResponse.json();
    console.error('❌ Registration failed:', error);
    return false;
  }

  const registerData = await registerResponse.json();
  console.log('✅ User registered:', { email: registerData.user.email, id: registerData.user.id });
  const userId = registerData.user.id;

  // Step 1.5: Login to get session token
  console.log('\n📝 Step 1.5: Login to get session token...');
  const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testUser.email,
      password: testUser.password
    })
  });

  if (!loginResponse.ok) {
    console.error('❌ Login failed - Status:', loginResponse.status);
    const responseText = await loginResponse.text();
    console.error('Response:', responseText.substring(0, 200));
    return false;
  }

  // Extract session cookie from Set-Cookie header
  const setCookieHeader = loginResponse.headers.get('set-cookie');
  if (!setCookieHeader || !setCookieHeader.includes('session=')) {
    console.error('❌ No session cookie in login response');
    return false;
  }

  // Parse session token from Set-Cookie header
  const sessionMatch = setCookieHeader.match(/session=([^;]+)/);
  if (!sessionMatch) {
    console.error('❌ Could not parse session token');
    return false;
  }

  const sessionToken = sessionMatch[1];
  console.log('✅ Session token obtained (first 20 chars):', sessionToken.substring(0, 20) + '...');

  // Step 2: Submit candidate profile via API
  console.log('\n📝 Step 2: Submit candidate profile via API...');
  console.log('Profile data to submit:', JSON.stringify(testProfileData, null, 2));

  const profileResponse = await fetch('http://localhost:3000/api/candidate-profile', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `session=${sessionToken}`
    },
    body: JSON.stringify(testProfileData)
  });

  if (!profileResponse.ok) {
    console.error('❌ Profile creation failed - Status:', profileResponse.status);
    const responseText = await profileResponse.text();
    console.error('Response:', responseText.substring(0, 200));
    return false;
  }

  const contentType = profileResponse.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    console.error('❌ Profile creation failed - Not JSON response');
    console.error('Content-Type:', contentType);
    const responseText = await profileResponse.text();
    console.error('Response:', responseText.substring(0, 200));
    return false;
  }

  const createdProfile = await profileResponse.json();
  console.log('✅ Profile created in database:');
  console.log(JSON.stringify(createdProfile, null, 2));

  // Step 3: Verify each field matches
  console.log('\n🔍 Step 3: Verify each field matches...');

  const fieldsToCheck = [
    { field: 'phone', submitted: testProfileData.phone, stored: createdProfile.phone },
    { field: 'location', submitted: testProfileData.location, stored: createdProfile.location },
    { field: 'employmentType', submitted: testProfileData.employmentType, stored: createdProfile.employmentType },
    { field: 'availabilityStatus', submitted: testProfileData.availabilityStatus, stored: createdProfile.availabilityStatus },
    { field: 'about', submitted: testProfileData.about, stored: createdProfile.about },
    { field: 'skills', submitted: testProfileData.skills, stored: createdProfile.skills },
    { field: 'portfolioUrl', submitted: testProfileData.portfolioUrl, stored: createdProfile.portfolioUrl },
    { field: 'githubUrl', submitted: testProfileData.githubUrl, stored: createdProfile.githubUrl },
    { field: 'linkedinUrl', submitted: testProfileData.linkedinUrl, stored: createdProfile.linkedinUrl },
    { field: 'isStudent', submitted: testProfileData.isStudent, stored: createdProfile.isStudent },
    { field: 'isGraduate', submitted: testProfileData.isGraduate, stored: createdProfile.isGraduate },
    { field: 'visibility', submitted: testProfileData.visibility, stored: createdProfile.visibility },
  ];

  let allMatch = true;
  for (const { field, submitted, stored } of fieldsToCheck) {
    const match = JSON.stringify(submitted) === JSON.stringify(stored);
    const icon = match ? '✅' : '❌';
    console.log(`${icon} ${field}:`);
    console.log(`   Submitted: ${JSON.stringify(submitted)}`);
    console.log(`   Stored:    ${JSON.stringify(stored)}`);
    if (!match) {
      allMatch = false;
    }
  }

  // Step 4: Verify skills array is correctly parsed
  console.log('\n🔍 Step 4: Verify skills array is correctly parsed...');
  const skillsMatch = Array.isArray(createdProfile.skills) &&
    createdProfile.skills.length === testProfileData.skills.length &&
    testProfileData.skills.every(skill => createdProfile.skills.includes(skill));

  if (skillsMatch) {
    console.log('✅ Skills array correctly parsed:', createdProfile.skills);
  } else {
    console.log('❌ Skills array mismatch!');
    console.log('Expected:', testProfileData.skills);
    console.log('Got:', createdProfile.skills);
    allMatch = false;
  }

  // Step 5: Verify JSON fields (experience, education) have correct defaults
  console.log('\n🔍 Step 5: Verify JSON fields (experience, education) have correct defaults...');
  const experienceMatch = Array.isArray(createdProfile.experience) && createdProfile.experience.length === 0;
  const educationMatch = Array.isArray(createdProfile.education) && createdProfile.education.length === 0;

  if (experienceMatch && educationMatch) {
    console.log('✅ JSON fields have correct empty array defaults:');
    console.log('   experience:', createdProfile.experience);
    console.log('   education:', createdProfile.education);
  } else {
    console.log('❌ JSON fields do not have correct defaults!');
    console.log('experience:', createdProfile.experience);
    console.log('education:', createdProfile.education);
    allMatch = false;
  }

  // Step 6: Verify userId is correctly set
  console.log('\n🔍 Step 6: Verify userId is correctly set...');
  if (createdProfile.userId === userId) {
    console.log('✅ userId correctly set:', createdProfile.userId);
  } else {
    console.log('❌ userId mismatch!');
    console.log('Expected:', userId);
    console.log('Got:', createdProfile.userId);
    allMatch = false;
  }

  // Step 7: Fetch profile via GET to confirm persistence
  console.log('\n🔍 Step 7: Fetch profile via GET to confirm persistence...');
  const getResponse = await fetch('http://localhost:3000/api/candidate-profile', {
    method: 'GET',
    headers: {
      'Cookie': `session=${sessionToken}`
    }
  });

  if (!getResponse.ok) {
    console.error('❌ Failed to fetch profile');
    return false;
  }

  const fetchedProfile = await getResponse.json();
  console.log('✅ Profile fetched from database:');

  // Verify fetched profile matches created profile
  const dataMatches = JSON.stringify(createdProfile) === JSON.stringify(fetchedProfile);
  if (dataMatches) {
    console.log('✅ Fetched profile matches created profile');
  } else {
    console.log('❌ Fetched profile does not match created profile!');
    allMatch = false;
  }

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('TEST SUMMARY');
  console.log('='.repeat(80));

  if (allMatch) {
    console.log('✅ Feature #110: PASSING');
    console.log('All database records correctly match submitted form data');
    console.log('\nTest Data:');
    console.log('  Email:', testUser.email);
    console.log('  User ID:', userId);
    console.log('  Profile ID:', createdProfile.id);
    console.log('\nCleanup:');
    console.log(`  DELETE FROM users WHERE email = '${testUser.email}';`);
    console.log(`  DELETE FROM candidate_profiles WHERE user_id = '${userId}';`);
    return true;
  } else {
    console.log('❌ Feature #110: FAILING');
    console.log('Some database records do not match submitted form data');
    return false;
  }
}

// Run the test
testFeature110()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Test error:', error);
    process.exit(1);
  });
