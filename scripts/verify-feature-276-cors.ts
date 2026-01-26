/**
 * Feature #276: CORS Policy Configuration
 * Verification Script
 *
 * This script tests that CORS headers are properly configured to:
 * 1. Allow requests from trusted origins
 * 2. Block requests from untrusted origins
 * 3. Handle preflight requests correctly
 * 4. Not allow credentials for untrusted origins
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

interface CORSHeaders {
  'access-control-allow-origin'?: string;
  'access-control-allow-methods'?: string;
  'access-control-allow-headers'?: string;
  'access-control-allow-credentials'?: string;
  'access-control-max-age'?: string;
  'access-control-expose-headers'?: string;
}

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
  headers?: CORSHeaders;
  status?: number;
}

const results: TestResult[] = {
  summary: [],
};

async function testPreflightFromTrustedOrigin(): Promise<TestResult> {
  const name = 'Preflight from trusted origin (localhost:3000)';
  console.log(`\n🧪 Test: ${name}`);

  try {
    const response = await fetch(`${BASE_URL}/api/test/cors-test`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type,Authorization',
      },
    });

    const headers: CORSHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin') || undefined,
      'access-control-allow-methods': response.headers.get('access-control-allow-methods') || undefined,
      'access-control-allow-headers': response.headers.get('access-control-allow-headers') || undefined,
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials') || undefined,
      'access-control-max-age': response.headers.get('access-control-max-age') || undefined,
    };

    console.log('Response status:', response.status);
    console.log('CORS headers:', JSON.stringify(headers, null, 2));

    const checks = [
      response.status === 204,
      headers['access-control-allow-origin'] === 'http://localhost:3000',
      headers['access-control-allow-credentials'] === 'true',
      headers['access-control-allow-methods']?.includes('POST'),
      headers['access-control-allow-headers']?.includes('Content-Type'),
    ];

    const passed = checks.every(c => c);

    return {
      name,
      passed,
      details: passed
        ? 'Preflight CORS headers correctly set for trusted origin'
        : `Failed checks: ${checks.filter((c, i) => !c).map((_, i) => ['status', 'origin', 'credentials', 'methods', 'headers'][i]).join(', ')}`,
      headers,
      status: response.status,
    };
  } catch (error: any) {
    return {
      name,
      passed: false,
      details: `Error: ${error.message}`,
    };
  }
}

async function testActualRequestFromTrustedOrigin(): Promise<TestResult> {
  const name = 'Actual GET request from trusted origin';
  console.log(`\n🧪 Test: ${name}`);

  try {
    const response = await fetch(`${BASE_URL}/api/test/cors-test`, {
      method: 'GET',
      headers: {
        'Origin': 'http://localhost:3000',
      },
    });

    const headers: CORSHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin') || undefined,
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials') || undefined,
    };

    const data = await response.json();

    console.log('Response status:', response.status);
    console.log('Response data:', data);
    console.log('CORS headers:', JSON.stringify(headers, null, 2));

    const passed =
      response.status === 200 &&
      headers['access-control-allow-origin'] === 'http://localhost:3000' &&
      headers['access-control-allow-credentials'] === 'true' &&
      data.message === 'CORS test successful';

    return {
      name,
      passed,
      details: passed
        ? 'Request from trusted origin allowed with proper CORS headers'
        : 'Request from trusted origin did not have expected CORS headers',
      headers,
      status: response.status,
    };
  } catch (error: any) {
    return {
      name,
      passed: false,
      details: `Error: ${error.message}`,
    };
  }
}

async function testPreflightFromUntrustedOrigin(): Promise<TestResult> {
  const name = 'Preflight from untrusted origin';
  console.log(`\n🧪 Test: ${name}`);

  try {
    const response = await fetch(`${BASE_URL}/api/test/cors-test`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'https://malicious-site.com',
        'Access-Control-Request-Method': 'POST',
      },
    });

    const headers: CORSHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin') || undefined,
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials') || undefined,
    };

    console.log('Response status:', response.status);
    console.log('CORS headers:', JSON.stringify(headers, null, 2));

    // For untrusted origins, we should either:
    // 1. Not set Access-Control-Allow-Origin (null or missing)
    // 2. Set it to 'null' to explicitly deny
    const isDenied =
      !headers['access-control-allow-origin'] ||
      headers['access-control-allow-origin'] === 'null' ||
      headers['access-control-allow-origin'] !== 'https://malicious-site.com';

    const passed = isDenied && !headers['access-control-allow-credentials'];

    return {
      name,
      passed,
      details: passed
        ? 'Untrusted origin correctly blocked'
        : 'Untrusted origin was not properly blocked',
      headers,
      status: response.status,
    };
  } catch (error: any) {
    return {
      name,
      passed: false,
      details: `Error: ${error.message}`,
    };
  }
}

async function testActualRequestFromUntrustedOrigin(): Promise<TestResult> {
  const name = 'Actual request from untrusted origin';
  console.log(`\n🧪 Test: ${name}`);

  try {
    const response = await fetch(`${BASE_URL}/api/test/cors-test`, {
      method: 'GET',
      headers: {
        'Origin': 'https://evil-hacker.com',
      },
    });

    const headers: CORSHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin') || undefined,
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials') || undefined,
    };

    console.log('Response status:', response.status);
    console.log('CORS headers:', JSON.stringify(headers, null, 2));

    // Untrusted origins should be blocked with 403 or no CORS headers
    const isBlocked =
      response.status === 403 ||
      !headers['access-control-allow-origin'] ||
      headers['access-control-allow-origin'] === 'null';

    const passed = isBlocked;

    return {
      name,
      passed,
      details: passed
        ? 'Request from untrusted origin blocked'
        : 'Request from untrusted origin was not blocked',
      headers,
      status: response.status,
    };
  } catch (error: any) {
    return {
      name,
      passed: false,
      details: `Error: ${error.message}`,
    };
  }
}

async function testCredentialsNotSentToUntrusted(): Promise<TestResult> {
  const name = 'Credentials not sent to untrusted origin';
  console.log(`\n🧪 Test: ${name}`);

  try {
    const response = await fetch(`${BASE_URL}/api/test/cors-test`, {
      method: 'GET',
      headers: {
        'Origin': 'https://untrusted-domain.com',
        'Authorization': 'Bearer fake-token',
      },
    });

    const headers: CORSHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin') || undefined,
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials') || undefined,
    };

    console.log('Response status:', response.status);
    console.log('CORS headers:', JSON.stringify(headers, null, 2));

    const passed =
      headers['access-control-allow-credentials'] !== 'true' &&
      (headers['access-control-allow-origin'] === 'null' ||
        !headers['access-control-allow-origin']);

    return {
      name,
      passed,
      details: passed
        ? 'Credentials correctly not sent to untrusted origin'
        : 'Credentials may be sent to untrusted origin (security issue)',
      headers,
      status: response.status,
    };
  } catch (error: any) {
    return {
      name,
      passed: false,
      details: `Error: ${error.message}`,
    };
  }
}

async function testMultipleTrustedOrigins(): Promise<TestResult> {
  const name = 'Preflight from alternative trusted origin (127.0.0.1:3000)';
  console.log(`\n🧪 Test: ${name}`);

  try {
    const response = await fetch(`${BASE_URL}/api/test/cors-test`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://127.0.0.1:3000',
        'Access-Control-Request-Method': 'GET',
      },
    });

    const headers: CORSHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin') || undefined,
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials') || undefined,
    };

    console.log('Response status:', response.status);
    console.log('CORS headers:', JSON.stringify(headers, null, 2));

    const passed =
      response.status === 204 &&
      headers['access-control-allow-origin'] === 'http://127.0.0.1:3000' &&
      headers['access-control-allow-credentials'] === 'true';

    return {
      name,
      passed,
      details: passed
        ? 'Alternative trusted origin (127.0.0.1:3000) correctly allowed'
        : 'Alternative trusted origin not properly handled',
      headers,
      status: response.status,
    };
  } catch (error: any) {
    return {
      name,
      passed: false,
      details: `Error: ${error.message}`,
    };
  }
}

async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  Feature #276: CORS Policy Configuration Verification     ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`\n🔍 Testing CORS configuration at: ${BASE_URL}\n`);

  const testFunctions = [
    testPreflightFromTrustedOrigin,
    testActualRequestFromTrustedOrigin,
    testPreflightFromUntrustedOrigin,
    testActualRequestFromUntrustedOrigin,
    testCredentialsNotSentToUntrusted,
    testMultipleTrustedOrigins,
  ];

  const results = [];

  for (const testFn of testFunctions) {
    const result = await testFn();
    results.push(result);

    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`\n${status}: ${result.name}`);
    if (!result.passed) {
      console.log(`   Details: ${result.details}`);
    }
  }

  console.log('\n\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  Test Summary                                            ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  const passed = results.filter(r => r.passed).length;
  const total = results.length;

  results.forEach(result => {
    const status = result.passed ? '✅' : '❌';
    console.log(`${status} ${result.name}`);
    if (!result.passed && result.details) {
      console.log(`   ${result.details}`);
    }
  });

  console.log(`\n📊 Results: ${passed}/${total} tests passed (${Math.round((passed / total) * 100)}%)\n`);

  if (passed === total) {
    console.log('🎉 All CORS tests passed! Feature #276 is working correctly.\n');
    process.exit(0);
  } else {
    console.log('⚠️  Some CORS tests failed. Please review the implementation.\n');
    process.exit(1);
  }
}

// Run all tests
runAllTests().catch(error => {
  console.error('Error running tests:', error);
  process.exit(1);
});
