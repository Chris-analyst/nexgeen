import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';

async function verifyFeature66() {
  console.log('=== Feature #66 Regression Test: Enrollment Persistence ===\n');

  // 1. Check test user exists
  const testUser = await db.select()
    .from(users)
    .where((users) => users.email === 'testuser11@nexgeen.test')
    .limit(1);

  if (testUser.length === 0) {
    console.log('❌ FAIL: Test user not found');
    return false;
  }

  console.log('✅ PASS: Test user found');
  console.log(`   User ID: ${testUser[0].id}`);
  console.log(`   Email: ${testUser[0].email}\n`);

  // 2. Check enrollment exists
  const userEnrollments = await db.select()
    .from(enrollments)
    .where((enrollments) => enrollments.userId === testUser[0].id);

  if (userEnrollments.length === 0) {
    console.log('❌ FAIL: No enrollments found for test user');
    return false;
  }

  console.log('✅ PASS: Enrollment found');
  console.log(`   Enrollment ID: ${userEnrollments[0].id}`);
  console.log(`   Program ID: ${userEnrollments[0].programId}`);
  console.log(`   Status: ${userEnrollments[0].status}`);
  console.log(`   Progress: ${userEnrollments[0].progress}`);
  console.log(`   Enrolled At: ${userEnrollments[0].enrolledAt}\n`);

  // 3. Check enrollment status is 'active'
  if (userEnrollments[0].status !== 'active') {
    console.log(`❌ FAIL: Enrollment status is "${userEnrollments[0].status}", expected "active"`);
    return false;
  }

  console.log('✅ PASS: Enrollment status is "active"\n');

  // 4. Get program details
  const program = await db.select()
    .from(programs)
    .where((programs) => programs.id === userEnrollments[0].programId)
    .limit(1);

  if (program.length === 0) {
    console.log('❌ FAIL: Program not found');
    return false;
  }

  console.log('✅ PASS: Program details retrieved');
  console.log(`   Program: ${program[0].title}`);
  console.log(`   Price: $${program[0].price}\n`);

  // 5. Verify all required fields exist
  const requiredFields = ['id', 'userId', 'programId', 'status', 'progress', 'enrolledAt'];
  const missingFields = requiredFields.filter(field => !(field in userEnrollments[0]));

  if (missingFields.length > 0) {
    console.log(`❌ FAIL: Missing required fields: ${missingFields.join(', ')}`);
    return false;
  }

  console.log('✅ PASS: All required fields present\n');

  console.log('=== Summary ===');
  console.log('Total Tests: 5');
  console.log('Passed: 5');
  console.log('Failed: 0');
  console.log('\n✅ Feature #66 REGRESSION TEST PASSED\n');

  console.log('Comparison with original test (2025-01-25):');
  console.log('- Original enrollment ID: 63b72b49-ea09-4235-9234-6881badf7b8f');
  console.log('- Current enrollment ID: ' + userEnrollments[0].id);
  console.log('- Match: ' + (userEnrollments[0].id === '63b72b49-ea09-4235-9234-6881badf7b8f' ? '✅ Same enrollment record' : '⚠️ Different enrollment (data may have been reset)'));

  return true;
}

verifyFeature66()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
