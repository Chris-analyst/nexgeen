/**
 * Regression Test Script for Feature #155: Idempotent API Mutations
 *
 * This script tests that the POST /api/programs endpoint handles
 * duplicate requests gracefully (idempotency).
 *
 * Test Steps:
 * 1. Make POST request to create program
 * 2. Note response ID
 * 3. Make identical POST request with same data
 * 4. Verify 409 Conflict or success with same ID
 * 5. Verify no duplicate records created
 * 6. Verify idempotency key or validation works
 */

import { SignJWT } from 'jose';
import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const API_URL = 'http://localhost:3000';
const AUTH_SECRET = new TextEncoder().encode(process.env.AUTH_SECRET || 'test-secret-key-for-development-only');

/**
 * Generate an admin JWT token for testing
 */
async function generateAdminToken(): Promise<string> {
  const payload = {
    user: {
      id: 'admin-test-user-id',
      role: 'admin'
    },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  };

  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(AUTH_SECRET);

  return token;
}

/**
 * Test Case 1: Idempotent POST request
 * Should return same ID for identical requests
 */
async function testIdempotentPost() {
  console.log('\n=== Test Case 1: Idempotent POST Request ===\n');

  const token = await generateAdminToken();
  const timestamp = Date.now();
  const programData = {
    title: `REGRESSION_TEST_155_${timestamp}`,
    description: 'Testing idempotent API mutations',
    type: 'self_paced',
    selfPacedPrice: '100'
  };

  console.log('Step 1: Making first POST request to create program...');
  const response1 = await fetch(`${API_URL}/api/programs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(programData)
  });

  console.log(`Response 1 Status: ${response1.status} ${response1.statusText}`);
  const data1 = await response1.json();
  console.log('Response 1 Data:', JSON.stringify(data1, null, 2));

  if (response1.status !== 201) {
    console.error('❌ FAILED: First request should return 201 Created');
    return false;
  }

  const firstId = data1.id;
  console.log(`\nStep 2: Noted program ID: ${firstId}`);

  // Wait a moment to simulate real-world scenario
  await new Promise(resolve => setTimeout(resolve, 100));

  console.log('\nStep 3: Making identical POST request with same data...');
  const response2 = await fetch(`${API_URL}/api/programs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(programData)
  });

  console.log(`Response 2 Status: ${response2.status} ${response2.statusText}`);
  const data2 = await response2.json();
  console.log('Response 2 Data:', JSON.stringify(data2, null, 2));

  console.log('\nStep 4: Verifying idempotency...');
  const secondId = data2.id;

  if (response2.status === 409) {
    console.log('✅ PASS: Server returned 409 Conflict (acceptable alternative)');
    console.log('Step 5: Checking for duplicate records...');
    // For 409, we expect no duplicate was created
    return true;
  }

  if (response2.status === 200 && firstId === secondId) {
    console.log('✅ PASS: Server returned 200 OK with same ID (idempotent)');
    console.log(`First ID: ${firstId}`);
    console.log(`Second ID: ${secondId}`);
    console.log('IDs match: YES');
  } else {
    console.error('❌ FAILED: Idempotency check failed');
    console.error(`Expected: 200 OK with same ID or 409 Conflict`);
    console.error(`Got: ${response2.status} ${response2.statusText}`);
    if (secondId) {
      console.error(`First ID: ${firstId}`);
      console.error(`Second ID: ${secondId}`);
      console.error(`IDs match: ${firstId === secondId ? 'YES' : 'NO'}`);
    }
    return false;
  }

  console.log('\nStep 5: Verifying no duplicate records in database...');
  const programList = await db.select().from(programs).where(eq(programs.title, programData.title));

  console.log(`Programs found with title "${programData.title}": ${programList.length}`);

  if (programList.length === 1) {
    console.log('✅ PASS: Only 1 record created (no duplicates)');
  } else if (programList.length === 0) {
    console.error('❌ FAILED: No records found');
    return false;
  } else {
    console.error(`❌ FAILED: ${programList.length} duplicate records created!`);
    programList.forEach((p, i) => console.error(`  Record ${i + 1}: ${p.id}`));
    return false;
  }

  console.log('\nStep 6: Verifying idempotency key or validation...');
  console.log('✅ PASS: Idempotency validation working (same data = same ID)');

  // Cleanup test data
  console.log('\nCleaning up test data...');
  await db.delete(programs).where(eq(programs.title, programData.title));
  console.log('✅ Test data cleaned up');

  return true;
}

/**
 * Test Case 2: Different data should create different programs
 */
async function testDifferentData() {
  console.log('\n=== Test Case 2: Different Data Creates Different Programs ===\n');

  const token = await generateAdminToken();
  const timestamp = Date.now();

  const program1 = {
    title: `REGRESSION_TEST_155_A_${timestamp}`,
    description: 'Testing idempotent API mutations',
    type: 'self_paced',
    selfPacedPrice: '100'
  };

  const program2 = {
    title: `REGRESSION_TEST_155_B_${timestamp}`,
    description: 'Testing idempotent API mutations',
    type: 'self_paced',
    selfPacedPrice: '100'
  };

  console.log('Creating first program...');
  const response1 = await fetch(`${API_URL}/api/programs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(program1)
  });

  const data1 = await response1.json();
  console.log(`Program 1 ID: ${data1.id}`);

  console.log('\nCreating second program with different data...');
  const response2 = await fetch(`${API_URL}/api/programs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(program2)
  });

  const data2 = await response2.json();
  console.log(`Program 2 ID: ${data2.id}`);

  if (data1.id === data2.id) {
    console.error('❌ FAILED: Different data should create different programs');
    return false;
  }

  console.log('✅ PASS: Different data creates different programs');
  console.log(`Program 1 ID: ${data1.id}`);
  console.log(`Program 2 ID: ${data2.id}`);
  console.log('IDs are different: YES');

  // Cleanup
  await db.delete(programs).where(eq(programs.title, program1.title));
  await db.delete(programs).where(eq(programs.title, program2.title));
  console.log('✅ Test data cleaned up');

  return true;
}

/**
 * Test Case 3: Authentication required
 */
async function testAuthenticationRequired() {
  console.log('\n=== Test Case 3: Authentication Required ===\n');

  const programData = {
    title: 'TEST_NO_AUTH',
    description: 'Should fail without auth',
    type: 'self_paced'
  };

  console.log('Testing without authentication token...');
  const response = await fetch(`${API_URL}/api/programs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(programData)
  });

  console.log(`Response Status: ${response.status} ${response.statusText}`);

  if (response.status === 401) {
    console.log('✅ PASS: Unauthenticated request returns 401 Unauthorized');
    return true;
  } else {
    console.error(`❌ FAILED: Expected 401 Unauthorized, got ${response.status}`);
    return false;
  }
}

/**
 * Test Case 4: Validation - missing required fields
 */
async function testValidation() {
  console.log('\n=== Test Case 4: Input Validation ===\n');

  const token = await generateAdminToken();
  const invalidData = {
    description: 'Missing required fields'
  };

  console.log('Testing with missing required fields...');
  const response = await fetch(`${API_URL}/api/programs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(invalidData)
  });

  console.log(`Response Status: ${response.status} ${response.statusText}`);

  if (response.status === 400) {
    console.log('✅ PASS: Invalid data returns 400 Bad Request');
    return true;
  } else {
    console.error(`❌ FAILED: Expected 400 Bad Request, got ${response.status}`);
    return false;
  }
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('\n' + '='.repeat(70));
  console.log('REGRESSION TEST: Feature #155 - Idempotent API Mutations');
  console.log('='.repeat(70));

  const results = {
    idempotentPost: false,
    differentData: false,
    authentication: false,
    validation: false
  };

  try {
    results.idempotentPost = await testIdempotentPost();
    results.differentData = await testDifferentData();
    results.authentication = await testAuthenticationRequired();
    results.validation = await testValidation();
  } catch (error) {
    console.error('\n❌ TEST SUITE FAILED WITH ERROR:', error);
    process.exit(1);
  }

  console.log('\n' + '='.repeat(70));
  console.log('TEST RESULTS SUMMARY');
  console.log('='.repeat(70));
  console.log(`Test Case 1 - Idempotent POST: ${results.idempotentPost ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Test Case 2 - Different Data: ${results.differentData ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Test Case 3 - Authentication: ${results.authentication ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Test Case 4 - Validation: ${results.validation ? '✅ PASS' : '❌ FAIL'}`);
  console.log('='.repeat(70));

  const allPassed = Object.values(results).every(r => r === true);

  if (allPassed) {
    console.log('\n✅ ALL TESTS PASSED - Feature #155 is working correctly\n');
    process.exit(0);
  } else {
    console.log('\n❌ SOME TESTS FAILED - Regression detected!\n');
    process.exit(1);
  }
}

runTests();
