import { config } from 'dotenv';

// Load environment variables
config({ path: '.env' });

const API_BASE = 'http://localhost:3000';

async function testAPIAuthentication() {
  console.log('=== Feature #42: API Route Authentication Required ===\n');

  // Step 1: Get list of protected API routes
  console.log('Step 1: Getting list of protected API routes...');
  const protectedRoutes = [
    '/api/user/profile',
    '/api/user/resume',
    '/api/enrollments',
    '/api/consultations',
    '/api/admin/users'
  ];
  console.log(`Found ${protectedRoutes.length} protected API routes to test\n`);

  // Test results
  const results = {
    withoutToken: [] as string[],
    withExpiredToken: [] as string[],
    withValidToken: [] as string[]
  };

  // Step 2 & 3: Test without token (should return 401)
  console.log('Step 2 & 3: Testing requests WITHOUT token...');
  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${API_BASE}${route}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        console.log(`✅ ${route} - Correctly returned 401 Unauthorized`);
        results.withoutToken.push(route);
      } else {
        console.log(`❌ ${route} - Returned ${response.status} (expected 401)`);
      }
    } catch (error) {
      console.log(`⚠️  ${route} - Error: ${error}`);
    }
  }
  console.log(`\nPassed: ${results.withoutToken.length}/${protectedRoutes.length} routes\n`);

  // Step 4 & 5: Test with expired token (should return 401)
  console.log('Step 4 & 5: Testing requests with EXPIRED token...');
  const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LWV4cGlyZWQiLCJpYXQiOjEwMDAwMDAwMDAsImV4cCI6MTAwMDAwMDAwMX0.signature'; // Obviously expired

  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${API_BASE}${route}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${expiredToken}`
        }
      });

      if (response.status === 401) {
        console.log(`✅ ${route} - Correctly rejected expired token with 401`);
        results.withExpiredToken.push(route);
      } else {
        console.log(`❌ ${route} - Returned ${response.status} (expected 401 for expired token)`);
      }
    } catch (error) {
      console.log(`⚠️  ${route} - Error: ${error}`);
    }
  }
  console.log(`\nPassed: ${results.withExpiredToken.length}/${protectedRoutes.length} routes\n`);

  // Step 6 & 7: Test with valid token (should return 200 or appropriate success code)
  console.log('Step 6 & 7: Testing requests with VALID token...');

  // First, create a test user and get a valid token
  console.log('\nCreating test user to get valid token...');
  const testEmail = `test-api-auth-${Date.now()}@example.com`;
  const testPassword = 'TestPass123';

  try {
    // Register test user
    const registerResponse = await fetch(`${API_BASE}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        name: 'API Auth Test User'
      })
    });

    if (!registerResponse.ok) {
      throw new Error(`Registration failed: ${registerResponse.status}`);
    }

    const registerData = await registerResponse.json();
    console.log(`✅ Test user created: ${testEmail}`);

    // Login to get token
    const loginResponse = await fetch(`${API_BASE}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword
      })
    });

    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.status}`);
    }

    const loginData = await loginResponse.json();
    const validToken = loginData.token;
    console.log(`✅ Obtained valid JWT token\n`);

    // Now test protected routes with valid token
    console.log('Testing protected routes with valid token...');
    for (const route of protectedRoutes) {
      try {
        const response = await fetch(`${API_BASE}${route}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${validToken}`
          }
        });

        // For admin routes, might get 403 Forbidden (valid auth but insufficient permissions)
        // For other routes, should get 200 OK or appropriate success code
        // The key is it should NOT be 401
        if (response.status !== 401) {
          console.log(`✅ ${route} - Accepted valid token (${response.status})`);
          results.withValidToken.push(route);
        } else {
          console.log(`❌ ${route} - Rejected valid token with 401`);
        }
      } catch (error) {
        console.log(`⚠️  ${route} - Error: ${error}`);
      }
    }
    console.log(`\nPassed: ${results.withValidToken.length}/${protectedRoutes.length} routes\n`);

  } catch (error) {
    console.error(`❌ Error getting valid token: ${error}`);
  }

  // Summary
  console.log('\n=== TEST SUMMARY ===');
  console.log(`No Token (401): ${results.withoutToken.length}/${protectedRoutes.length} passed`);
  console.log(`Expired Token (401): ${results.withExpiredToken.length}/${protectedRoutes.length} passed`);
  console.log(`Valid Token (not 401): ${results.withValidToken.length}/${protectedRoutes.length} passed`);

  const totalPassed = results.withoutToken.length + results.withExpiredToken.length + results.withValidToken.length;
  const totalTests = protectedRoutes.length * 3;
  const passRate = Math.round((totalPassed / totalTests) * 100);

  console.log(`\nOverall: ${totalPassed}/${totalTests} tests passed (${passRate}%)`);

  if (passRate === 100) {
    console.log('\n✅ Feature #42: PASSED - All API routes require valid authentication');
  } else {
    console.log('\n❌ Feature #42: FAILED - Some routes do not properly enforce authentication');
  }

  return {
    passed: passRate === 100,
    results,
    passRate
  };
}

// Run the test
testAPIAuthentication()
  .then(result => {
    process.exit(result.passed ? 0 : 1);
  })
  .catch(error => {
    console.error('Test error:', error);
    process.exit(1);
  });
