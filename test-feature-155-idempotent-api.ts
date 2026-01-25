/**
 * Test Feature #155: Idempotent API mutations
 *
 * This test verifies that API mutations handle duplicate requests gracefully
 * by either:
 * 1. Returning 409 Conflict with existing resource
 * 2. Returning success with same resource ID (idempotent)
 */

const API_BASE = 'http://localhost:3000';

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
  statusCode?: number;
  responseBody?: any;
}

const results: TestResult[] = [];

async function testPostEndpoint(
  name: string,
  url: string,
  data: any,
  sessionCookie: string
): Promise<TestResult> {
  try {
    console.log(`\n📝 Testing: ${name}`);
    console.log(`   URL: ${url}`);

    // First request
    const response1 = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `session=${sessionCookie}`,
      },
      body: JSON.stringify(data),
    });

    const body1 = await response1.json();
    console.log(`   First request: ${response1.status} ${response1.statusText}`);

    if (!response1.ok) {
      return {
        name,
        passed: false,
        details: `First request failed: ${response1.status}`,
        statusCode: response1.status,
        responseBody: body1,
      };
    }

    const resourceId = body1.id || body1.data?.id;
    console.log(`   Resource ID: ${resourceId}`);

    // Second identical request (should be idempotent)
    const response2 = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `session=${sessionCookie}`,
      },
      body: JSON.stringify(data),
    });

    const body2 = await response2.json();
    console.log(`   Second request: ${response2.status} ${response2.statusText}`);

    // Check idempotency
    if (response2.status === 409) {
      // 409 Conflict is acceptable - indicates duplicate detection
      console.log(`   ✅ Idempotent (409 Conflict)`);
      return {
        name,
        passed: true,
        details: 'Returns 409 Conflict for duplicate request',
        statusCode: response2.status,
        responseBody: body2,
      };
    }

    if (response2.ok && body2.id === resourceId) {
      // Returns same resource ID - idempotent
      console.log(`   ✅ Idempotent (same ID: ${resourceId})`);
      return {
        name,
        passed: true,
        details: `Returns same resource ID: ${resourceId}`,
        statusCode: response2.status,
        responseBody: body2,
      };
    }

    // Not idempotent - created duplicate or failed
    const duplicate = body2.id !== resourceId;
    console.log(`   ❌ Not idempotent (duplicate created: ${duplicate})`);
    return {
      name,
      passed: false,
      details: duplicate ? 'Created duplicate resource' : 'Unexpected response',
      statusCode: response2.status,
      responseBody: body2,
    };
  } catch (error) {
    console.log(`   ❌ Error: ${error}`);
    return {
      name,
      passed: false,
      details: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function getAdminSession(): Promise<string> {
  // First, check if we have a test admin
  const loginResponse = await fetch(`${API_BASE}/sign-in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@nexgeen.com',
      password: 'admin12345678',
    }),
  });

  if (loginResponse.ok) {
    const setCookie = loginResponse.headers.get('set-cookie');
    if (setCookie) {
      const match = setCookie.match(/session=([^;]+)/);
      if (match) {
        console.log('✅ Logged in as admin');
        return match[1];
      }
    }
  }

  throw new Error('Failed to get admin session');
}

async function main() {
  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║         FEATURE #155: IDEMPOTENT API MUTATIONS TEST           ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  try {
    const session = await getAdminSession();

    // Test 1: POST /api/programs (create program)
    const testProgramData = {
      title: `Test Idempotent Program ${Date.now()}`,
      description: 'Testing idempotency for program creation',
      type: 'self_paced',
      selfPacedPrice: '99.99',
      instructorLedPrice: '0',
    };

    const result1 = await testPostEndpoint(
      'POST /api/programs (create program)',
      `${API_BASE}/api/programs`,
      testProgramData,
      session
    );
    results.push(result1);

    // Clean up test program if created
    if (result1.responseBody?.id) {
      await fetch(`${API_BASE}/api/programs/${result1.responseBody.id}`, {
        method: 'DELETE',
        headers: { 'Cookie': `session=${session}` },
      });
    }

  } catch (error) {
    console.log('\n❌ Test setup failed:', error);
    results.push({
      name: 'Test Setup',
      passed: false,
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }

  // Print results
  console.log('\n╔═══════════════════════════════════════════════════════════════╗');
  console.log('║                        TEST RESULTS                          ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;

  results.forEach((result) => {
    const icon = result.passed ? '✅' : '❌';
    console.log(`${icon} ${result.name}`);
    console.log(`   ${result.details}`);
    if (result.statusCode) {
      console.log(`   Status: ${result.statusCode}`);
    }
    console.log();
  });

  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log(`║                   TOTAL: ${passed}/${total} tests passed                  ║`);
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  if (passed === total) {
    console.log('✅ Feature #155: Idempotent API mutations - PASSING\n');
  } else {
    console.log('❌ Feature #155: Idempotent API mutations - NEEDS IMPLEMENTATION\n');
  }
}

main().catch(console.error);
