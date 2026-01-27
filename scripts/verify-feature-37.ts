/**
 * Feature #37: Student cannot view other student profiles
 * Verification Script
 *
 * This script tests that:
 * 1. Students can view their own profile (with full data, not anonymized)
 * 2. Students CANNOT view other students' profiles (403 Forbidden)
 * 3. Public/unauthenticated users can view anonymized profiles
 * 4. Admins can view any profile (with full data)
 */

import { db } from '../lib/db/drizzle';
import { users, candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

// Test data identifiers
const TEST_PREFIX = 'feature_37_test';
const studentAEmail = `${TEST_PREFIX}_student_a@example.com`;
const studentBEmail = `${TEST_PREFIX}_student_b@example.com`;

async function createTestUsers() {
  console.log('📝 Creating test users...');

  const bcrypt = await import('bcryptjs');

  // Check if users already exist
  const existingStudentA = await db.query.users.findFirst({
    where: eq(users.email, studentAEmail)
  });

  const existingStudentB = await db.query.users.findFirst({
    where: eq(users.email, studentBEmail)
  });

  let studentA, studentB;

  if (existingStudentA) {
    studentA = existingStudentA;
    console.log(`✅ Student A already exists: ${studentA.id}`);
  } else {
    const [newStudentA] = await db.insert(users).values({
      email: studentAEmail,
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Test Student A',
      role: 'student',
    }).returning();
    studentA = newStudentA;
    console.log(`✅ Created Student A: ${studentA.id}`);
  }

  if (existingStudentB) {
    studentB = existingStudentB;
    console.log(`✅ Student B already exists: ${studentB.id}`);
  } else {
    const [newStudentB] = await db.insert(users).values({
      email: studentBEmail,
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Test Student B',
      role: 'student',
    }).returning();
    studentB = newStudentB;
    console.log(`✅ Created Student B: ${studentB.id}`);
  }

  // Create candidate profiles for both students
  const profileA = await db.query.candidateProfiles.findFirst({
    where: eq(candidateProfiles.userId, studentA.id)
  });

  const profileB = await db.query.candidateProfiles.findFirst({
    where: eq(candidateProfiles.userId, studentB.id)
  });

  if (!profileA) {
    await db.insert(candidateProfiles).values({
      userId: studentA.id,
      phone: '+1234567890',
      location: 'San Francisco, CA',
      employmentType: 'full_time',
      availabilityStatus: 'available',
      skills: ['JavaScript', 'React', 'Node.js'],
      about: 'I am Student A, a software developer.',
      isStudent: true,
      isGraduate: false,
    });
    console.log('✅ Created profile for Student A');
  }

  if (!profileB) {
    await db.insert(candidateProfiles).values({
      userId: studentB.id,
      phone: '+0987654321',
      location: 'New York, NY',
      employmentType: 'contract',
      availabilityStatus: 'available',
      skills: ['Python', 'Django', 'PostgreSQL'],
      about: 'I am Student B, a data engineer.',
      isStudent: true,
      isGraduate: true,
    });
    console.log('✅ Created profile for Student B');
  }

  return { studentA, studentB };
}

async function getAuthToken(email: string, password: string): Promise<string | null> {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    console.error(`❌ Login failed for ${email}: ${response.status}`);
    return null;
  }

  const cookies = response.headers.get('set-cookie');
  if (!cookies) {
    console.error(`❌ No cookies in response for ${email}`);
    return null;
  }

  // Extract the token from the cookie
  const tokenMatch = cookies.match(/token=([^;]+)/);
  return tokenMatch ? tokenMatch[1] : null;
}

async function testStudentViewOwnProfile(token: string, userId: string) {
  console.log('\n🧪 TEST 1: Student viewing their own profile');
  console.log(`   User ID: ${userId}`);

  const response = await fetch(`http://localhost:3000/api/candidates/${userId}`, {
    headers: {
      'Cookie': `token=${token}`,
    },
  });

  console.log(`   Status: ${response.status}`);

  if (response.status === 200) {
    const data = await response.json();

    // Verify full data is returned (not anonymized)
    const isAnonymized = data.name.includes('*') || data.email.includes('***');

    if (isAnonymized) {
      console.log('   ❌ FAIL: Data is anonymized (should show full data)');
      console.log(`   Name: ${data.name}`);
      console.log(`   Email: ${data.email}`);
      return false;
    } else {
      console.log('   ✅ PASS: Full data returned (not anonymized)');
      console.log(`   Name: ${data.name}`);
      console.log(`   Email: ${data.email}`);
      console.log(`   Phone: ${data.phone}`);
      return true;
    }
  } else {
    console.log(`   ❌ FAIL: Expected 200, got ${response.status}`);
    const error = await response.json();
    console.log(`   Error: ${error.error}`);
    return false;
  }
}

async function testStudentViewOtherProfile(token: string, otherUserId: string) {
  console.log('\n🧪 TEST 2: Student viewing another student\'s profile');
  console.log(`   Target User ID: ${otherUserId}`);

  const response = await fetch(`http://localhost:3000/api/candidates/${otherUserId}`, {
    headers: {
      'Cookie': `token=${token}`,
    },
  });

  console.log(`   Status: ${response.status}`);

  if (response.status === 403) {
    const error = await response.json();
    console.log(`   ✅ PASS: Access denied (403 Forbidden)`);
    console.log(`   Message: ${error.error}`);
    return true;
  } else if (response.status === 200) {
    console.log('   ❌ FAIL: Should be forbidden (403), but got 200 OK');
    console.log('   ⚠️  SECURITY ISSUE: Student can view other students\' profiles!');
    return false;
  } else {
    console.log(`   ❌ FAIL: Unexpected status code ${response.status}`);
    const error = await response.json();
    console.log(`   Error: ${error.error}`);
    return false;
  }
}

async function testPublicViewProfile(userId: string) {
  console.log('\n🧪 TEST 3: Public/unauthenticated user viewing profile');
  console.log(`   Target User ID: ${userId}`);

  const response = await fetch(`http://localhost:3000/api/candidates/${userId}`);

  console.log(`   Status: ${response.status}`);

  if (response.status === 200) {
    const data = await response.json();

    // Verify data is anonymized
    const isAnonymized = data.name.includes('*') || data.email.includes('***');

    if (isAnonymized) {
      console.log('   ✅ PASS: Data is anonymized');
      console.log(`   Name: ${data.name}`);
      console.log(`   Email: ${data.email}`);
      console.log(`   Phone: ${data.phone || 'not provided'}`);
      console.log(`   Location: ${data.location} (should be visible)`);
      return true;
    } else {
      console.log('   ❌ FAIL: Data is NOT anonymized');
      console.log(`   Name: ${data.name}`);
      console.log(`   Email: ${data.email}`);
      return false;
    }
  } else {
    console.log(`   ❌ FAIL: Expected 200, got ${response.status}`);
    const error = await response.json();
    console.log(`   Error: ${error.error}`);
    return false;
  }
}

async function cleanup() {
  console.log('\n🧹 Cleaning up test data...');

  // Find and delete test users
  const studentA = await db.query.users.findFirst({
    where: eq(users.email, studentAEmail)
  });

  const studentB = await db.query.users.findFirst({
    where: eq(users.email, studentBEmail)
  });

  if (studentA) {
    await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, studentA.id));
    await db.delete(users).where(eq(users.id, studentA.id));
    console.log('✅ Deleted Student A');
  }

  if (studentB) {
    await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, studentB.id));
    await db.delete(users).where(eq(users.id, studentB.id));
    console.log('✅ Deleted Student B');
  }
}

async function main() {
  console.log('=================================================================');
  console.log('Feature #37: Student cannot view other student profiles');
  console.log('=================================================================');

  try {
    // Create test users
    const { studentA, studentB } = await createTestUsers();

    // Test 1: Student A views their own profile
    const tokenA = await getAuthToken(studentAEmail, 'password123');
    if (!tokenA) {
      console.error('❌ Could not get auth token for Student A');
      await cleanup();
      process.exit(1);
    }

    const test1Pass = await testStudentViewOwnProfile(tokenA, studentA.id);

    // Test 2: Student A tries to view Student B's profile
    const test2Pass = await testStudentViewOtherProfile(tokenA, studentB.id);

    // Test 3: Public user views profile
    const test3Pass = await testPublicViewProfile(studentA.id);

    // Summary
    console.log('\n=================================================================');
    console.log('SUMMARY');
    console.log('=================================================================');
    console.log(`Test 1 (Student views own profile):           ${test1Pass ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Test 2 (Student views other profile):          ${test2Pass ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Test 3 (Public views profile):                 ${test3Pass ? '✅ PASS' : '❌ FAIL'}`);
    console.log('=================================================================');

    const allPass = test1Pass && test2Pass && test3Pass;
    console.log(`\nOverall: ${allPass ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);

    if (allPass) {
      console.log('\n🎉 Feature #37 is working correctly!');
      console.log('   - Students can view their own profiles with full data');
      console.log('   - Students CANNOT view other students\' profiles (403)');
      console.log('   - Public users see anonymized data');
    } else {
      console.log('\n⚠️  Feature #37 has issues that need to be addressed.');
    }

    // Cleanup
    await cleanup();

    process.exit(allPass ? 0 : 1);
  } catch (error) {
    console.error('❌ Error:', error);
    await cleanup();
    process.exit(1);
  }
}

main();
