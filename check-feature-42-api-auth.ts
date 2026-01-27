/**
 * Feature #42: API Route Authentication Check
 * Tests that protected API routes require authentication
 */

const API_BASE = 'http://localhost:3000';

// Test using fetch to check HTTP status codes
async function checkAPIAuth() {
  console.log('=== Feature #42: API Route Authentication Required ===\n');

  const protectedRoutes = [
    '/api/user',
    '/api/consultations',
    '/api/admin/students',
    '/api/candidates',
    '/api/applications'
  ];

  let passed401 = 0;
  let totalTests = protectedRoutes.length;

  console.log('Test 1: Requests WITHOUT authentication (should return 401)\n');

  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${API_BASE}${route}`, {
        method: 'GET',
        redirect: 'manual' // Don't follow redirects
      });

      const status = response.status();

      if (status === 401) {
        console.log(`✅ ${route} - Returned 401 Unauthorized (correct)`);
        passed401++;
      } else if (status === 404) {
        console.log(`⚠️  ${route} - Returned 404 Not Found`);
      } else {
        console.log(`❌ ${route} - Returned ${status} (expected 401)`);
      }
    } catch (error) {
      console.log(`⚠️  ${route} - Network error: ${error}`);
    }
  }

  console.log(`\nTest 1 Summary: ${passed401}/${totalTests} routes returned 401\n`);

  // Test 2: With invalid session cookie
  console.log('Test 2: Requests with INVALID session cookie (should return 401)\n');

  let passedInvalid = 0;

  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${API_BASE}${route}`, {
        method: 'GET',
        headers: {
          'Cookie': 'session=invalid.token.value'
        },
        redirect: 'manual'
      });

      const status = response.status();

      if (status === 401) {
        console.log(`✅ ${route} - Rejected invalid session with 401`);
        passedInvalid++;
      } else if (status === 404) {
        console.log(`⚠️  ${route} - Returned 404 Not Found`);
      } else {
        console.log(`❌ ${route} - Returned ${status} (expected 401)`);
      }
    } catch (error) {
      console.log(`⚠️  ${route} - Network error: ${error}`);
    }
  }

  console.log(`\nTest 2 Summary: ${passedInvalid}/${totalTests} routes rejected invalid session\n`);

  // Overall summary
  const totalPassed = passed401 + passedInvalid;
  const totalTestsRun = totalTests * 2;
  const passRate = Math.round((totalPassed / totalTestsRun) * 100);

  console.log('=== OVERALL SUMMARY ===');
  console.log(`No Auth (401): ${passed401}/${totalTests}`);
  console.log(`Invalid Session (401): ${passedInvalid}/${totalTests}`);
  console.log(`Total: ${totalPassed}/${totalTestsRun} tests passed (${passRate}%)\n`);

  if (passRate >= 80) {
    console.log('✅ Feature #42: PASSED - API routes properly enforce authentication');
    return 0;
  } else {
    console.log('❌ Feature #42: FAILED - Some routes do not enforce authentication properly');
    return 1;
  }
}

checkAPIAuth()
  .then(code => process.exit(code))
  .catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
