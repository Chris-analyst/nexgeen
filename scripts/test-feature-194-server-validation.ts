/**
 * Test script for Feature #194: Server-side validation backup
 *
 * This script tests that the server validates input even when client validation
 * is bypassed by calling the API directly with invalid data.
 */

const BASE_URL = 'http://localhost:3000';

interface TestResult {
  test: string;
  passed: boolean;
  status: number;
  message: string;
  details?: any;
}

const results: TestResult[] = [];

async function testInvalidEmail(): Promise<TestResult> {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'invalid-email-format',
        password: 'password123',
        name: 'Test User 194'
      })
    });

    const data = await response.json();

    return {
      test: 'Invalid email format rejected',
      passed: response.status === 400 && data.error === 'Validation failed',
      status: response.status,
      message: response.status === 400
        ? '✅ Server correctly rejected invalid email'
        : `❌ Expected 400, got ${response.status}`,
      details: data
    };
  } catch (error: any) {
    return {
      test: 'Invalid email format rejected',
      passed: false,
      status: 0,
      message: `❌ Request failed: ${error.message}`,
      details: error
    };
  }
}

async function testShortPassword(): Promise<TestResult> {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test-feature-194-short@example.com',
        password: 'short',
        name: 'Test User 194'
      })
    });

    const data = await response.json();

    return {
      test: 'Short password rejected',
      passed: response.status === 400 && data.error === 'Validation failed',
      status: response.status,
      message: response.status === 400
        ? '✅ Server correctly rejected short password'
        : `❌ Expected 400, got ${response.status}`,
      details: data
    };
  } catch (error: any) {
    return {
      test: 'Short password rejected',
      passed: false,
      status: 0,
      message: `❌ Request failed: ${error.message}`,
      details: error
    };
  }
}

async function testMissingRequiredFields(): Promise<TestResult> {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Missing email and password
        name: 'Test User 194'
      })
    });

    const data = await response.json();

    return {
      test: 'Missing required fields rejected',
      passed: response.status === 400 && data.error === 'Validation failed',
      status: response.status,
      message: response.status === 400
        ? '✅ Server correctly rejected missing required fields'
        : `❌ Expected 400, got ${response.status}`,
      details: data
    };
  } catch (error: any) {
    return {
      test: 'Missing required fields rejected',
      passed: false,
      status: 0,
      message: `❌ Request failed: ${error.message}`,
      details: error
    };
  }
}

async function testEmptyFields(): Promise<TestResult> {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: '',
        password: '',
        name: ''
      })
    });

    const data = await response.json();

    return {
      test: 'Empty fields rejected',
      passed: response.status === 400 && data.error === 'Validation failed',
      status: response.status,
      message: response.status === 400
        ? '✅ Server correctly rejected empty fields'
        : `❌ Expected 400, got ${response.status}`,
      details: data
    };
  } catch (error: any) {
    return {
      test: 'Empty fields rejected',
      passed: false,
      status: 0,
      message: `❌ Request failed: ${error.message}`,
      details: error
    };
  }
}

async function testValidRegistration(): Promise<TestResult> {
  const testEmail = `test-feature-194-valid-${Date.now()}@example.com`;

  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        password: 'password123',
        name: 'Test User 194 Valid'
      })
    });

    const data = await response.json();

    return {
      test: 'Valid registration accepted',
      passed: response.status === 201 && data.success === true,
      status: response.status,
      message: response.status === 201
        ? '✅ Server correctly accepted valid registration'
        : `❌ Expected 201, got ${response.status}`,
      details: data
    };
  } catch (error: any) {
    return {
      test: 'Valid registration accepted',
      passed: false,
      status: 0,
      message: `❌ Request failed: ${error.message}`,
      details: error
    };
  }
}

async function testDuplicateEmail(): Promise<TestResult> {
  const testEmail = `test-feature-194-duplicate@example.com`;

  // First registration should succeed
  await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: testEmail,
      password: 'password123',
      name: 'Test User 194 Duplicate'
    })
  });

  // Second registration should fail
  try {
    const response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        password: 'password456',
        name: 'Test User 194 Duplicate 2'
      })
    });

    const data = await response.json();

    return {
      test: 'Duplicate email rejected',
      passed: response.status === 400 && data.error === 'User already exists',
      status: response.status,
      message: response.status === 400
        ? '✅ Server correctly rejected duplicate email'
        : `❌ Expected 400, got ${response.status}`,
      details: data
    };
  } catch (error: any) {
    return {
      test: 'Duplicate email rejected',
      passed: false,
      status: 0,
      message: `❌ Request failed: ${error.message}`,
      details: error
    };
  }
}

async function runTests() {
  console.log('========================================');
  console.log('Feature #194: Server-side validation backup');
  console.log('========================================\n');

  console.log('Testing that server validates input even when client validation is bypassed...\n');

  results.push(await testInvalidEmail());
  results.push(await testShortPassword());
  results.push(await testMissingRequiredFields());
  results.push(await testEmptyFields());
  results.push(await testValidRegistration());
  results.push(await testDuplicateEmail());

  // Print results
  console.log('Test Results:');
  console.log('-------------\n');

  const passed = results.filter(r => r.passed).length;
  const total = results.length;

  results.forEach((result, index) => {
    console.log(`${index + 1}. ${result.test}`);
    console.log(`   Status: ${result.status}`);
    console.log(`   Message: ${result.message}`);
    if (result.details && !result.passed) {
      console.log(`   Details:`, JSON.stringify(result.details, null, 2));
    }
    console.log('');
  });

  console.log('========================================');
  console.log(`Summary: ${passed}/${total} tests passed`);
  console.log('========================================');

  if (passed === total) {
    console.log('\n✅ All server-side validation tests passed!');
    console.log('Server correctly rejects invalid data even when client validation is bypassed.');
  } else {
    console.log('\n❌ Some tests failed. Please review the results above.');
  }

  return passed === total;
}

// Run tests
runTests()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Test suite error:', error);
    process.exit(1);
  });
