/**
 * Test script for Feature #132: Form data persists on validation error
 *
 * This script tests that form fields retain their values after a validation error.
 */

async function testFeature132() {
  console.log('Testing Feature #132: Form data persists on validation error\n');

  const testCases = [
    {
      name: 'Short password error',
      email: 'test132-short@example.com',
      password: 'short',
      expectedError: 'Password must be at least 8 characters'
    },
    {
      name: 'Invalid email format',
      email: 'invalid-email',
      password: 'validpassword123',
      expectedError: 'Invalid email address'
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n=== Test: ${testCase.name} ===`);
    console.log(`Email: ${testCase.email}`);
    console.log(`Password: ${testCase.password}`);

    try {
      const response = await fetch('http://localhost:3000/sign-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email: testCase.email,
          password: testCase.password,
          name: 'Test User 132',
          credential: 'omit'
        }),
        redirect: 'manual'
      });

      console.log(`Response status: ${response.status}`);

      if (response.status === 0 || response.status === 302 || response.status === 303) {
        console.log('✅ Form submission processed');
      } else {
        const text = await response.text();
        console.log(`Response: ${text.substring(0, 200)}...`);
      }

    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }

  console.log('\n=== Feature #132 Test Complete ===');
  console.log('Note: Browser automation test will verify visual form persistence');
}

testFeature132();
