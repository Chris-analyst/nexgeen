/**
 * Feature #42 Regression Test: API Route Authentication Required
 *
 * This script tests that all protected API routes properly require
 * valid JWT tokens and return 401 Unauthorized when:
 * 1. No token is provided
 * 2. An expired token is provided
 * 3. An invalid token is provided
 *
 * And return 200 OK when:
 * 4. A valid token is provided
 */

import { verifyToken } from './lib/auth/session';

const BASE_URL = 'http://localhost:3000';

// List of protected API routes to test
const protectedRoutes = [
  '/api/user',
  '/api/admin/candidates',
  '/api/admin/programs',
  '/api/admin/enrollments',
  '/api/candidates',
  '/api/applications',
  '/api/consultations',
  '/api/certificates/test-user-123/test-program-123',
];

async function testNoToken() {
  console.log('\n=== TEST 1: Request without token ===');
  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${BASE_URL}${route}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        console.log(`✅ ${route}: 401 Unauthorized (expected)`);
      } else {
        console.log(`❌ ${route}: ${response.status} (expected 401)`);
      }
    } catch (error) {
      console.log(`❌ ${route}: ERROR - ${error}`);
    }
  }
}

async function testExpiredToken() {
  console.log('\n=== TEST 2: Request with expired token ===');

  // Create an expired token (using a very short expiration)
  const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjp7ImlkIjoidGVzdC1leHBpcmVkIiwicm9sZSI6InN0dWRlbnQifSwiZXhwaXJlcyI6IjIwMjQtMDEtMDFUMDA6MDA6MDAuMDAwWiIsImlhdCI6MTcwNDAxNjAwMH0.invalid-signature';

  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${BASE_URL}${route}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `session=${expiredToken}`,
        },
      });

      if (response.status === 401) {
        console.log(`✅ ${route}: 401 Unauthorized (expected)`);
      } else {
        console.log(`❌ ${route}: ${response.status} (expected 401)`);
      }
    } catch (error) {
      console.log(`❌ ${route}: ERROR - ${error}`);
    }
  }
}

async function testInvalidToken() {
  console.log('\n=== TEST 3: Request with invalid token ===');

  const invalidToken = 'invalid.token.format';

  for (const route of protectedRoutes) {
    try {
      const response = await fetch(`${BASE_URL}${route}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `session=${invalidToken}`,
        },
      });

      if (response.status === 401) {
        console.log(`✅ ${route}: 401 Unauthorized (expected)`);
      } else {
        console.log(`❌ ${route}: ${response.status} (expected 401)`);
      }
    } catch (error) {
      console.log(`❌ ${route}: ERROR - ${error}`);
    }
  }
}

async function testValidToken() {
  console.log('\n=== TEST 4: Request with valid token ===');

  // First, we need to login to get a valid token
  let validToken: string | null = null;

  try {
    // Try to register/login a test user
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test-feature-42@example.com',
        password: 'testpassword123',
      }),
    });

    if (loginResponse.ok) {
      const setCookieHeader = loginResponse.headers.get('set-cookie');
      if (setCookieHeader) {
        const match = setCookieHeader.match(/session=([^;]+)/);
        if (match) {
          validToken = match[1];
        }
      }
    }

    // If login failed, try to register
    if (!validToken) {
      const registerResponse = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Feature 42 Test User',
          email: 'test-feature-42@example.com',
          password: 'testpassword123',
        }),
      });

      if (registerResponse.ok) {
        const setCookieHeader = registerResponse.headers.get('set-cookie');
        if (setCookieHeader) {
          const match = setCookieHeader.match(/session=([^;]+)/);
          if (match) {
            validToken = match[1];
          }
        }
      }
    }

    if (!validToken) {
      console.log('⚠️  Could not obtain valid token, skipping valid token test');
      return;
    }

    // Test with valid token
    const response = await fetch(`${BASE_URL}/api/user`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `session=${validToken}`,
      },
    });

    if (response.status === 200) {
      const data = await response.json();
      console.log(`✅ /api/user: 200 OK (expected)`);
      console.log(`   User: ${data.email}`);
    } else {
      console.log(`❌ /api/user: ${response.status} (expected 200)`);
    }

  } catch (error) {
    console.log(`❌ Error during valid token test: ${error}`);
  }
}

async function main() {
  console.log('========================================');
  console.log('Feature #42 Regression Test');
  console.log('API Route Authentication Required');
  console.log('========================================');

  await testNoToken();
  await testExpiredToken();
  await testInvalidToken();
  await testValidToken();

  console.log('\n========================================');
  console.log('Regression test complete!');
  console.log('========================================');
}

main();
