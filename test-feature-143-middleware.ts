/**
 * Test Feature #143: Admin route access control
 *
 * This script tests that:
 * 1. Student users cannot access /admin routes (should redirect)
 * 2. Admin users CAN access /admin routes
 */

async function testFeature143() {
  const baseUrl = 'http://localhost:3000';

  console.log('=== Feature #143: Admin Route Access Control Test ===\n');

  // Test 1: Login as student and try to access admin route
  console.log('Test 1: Login as student, attempt to access /admin/programs');
  console.log('--------------------------------------------------------');

  const signInResponse = await fetch(`${baseUrl}/api/auth/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'feature143-student@nexgeen.test',
      password: 'test123'
    }),
    redirect: 'manual'
  });

  console.log('Sign-in response status:', signInResponse.status);

  // Get the session cookie from the response
  const setCookieHeader = signInResponse.headers.get('set-cookie');
  let sessionCookie = '';
  if (setCookieHeader) {
    const match = setCookieHeader.match(/session=([^;]+)/);
    if (match) {
      sessionCookie = match[1];
      console.log('✅ Session cookie obtained');
    }
  }

  if (!sessionCookie) {
    console.log('❌ Failed to get session cookie');
    console.log('Sign-in response:', await signInResponse.text());
    return;
  }

  // Now try to access /admin/programs with the student session
  const adminResponse = await fetch(`${baseUrl}/admin/programs`, {
    headers: {
      'Cookie': `session=${sessionCookie}`
    },
    redirect: 'manual'
  });

  console.log('Admin access response status:', adminResponse.status);
  console.log('Final URL:', adminResponse.headers.get('location') || adminResponse.url);

  if (adminResponse.status === 302 || adminResponse.status === 307 || adminResponse.status === 301) {
    const redirectLocation = adminResponse.headers.get('location');
    console.log('✅ Student was redirected (expected behavior)');
    console.log('   Redirect to:', redirectLocation);

    if (redirectLocation?.includes('/dashboard') || redirectLocation?.includes('access_denied')) {
      console.log('   ✅ Redirect indicates access denied');
    }
  } else if (adminResponse.status === 200) {
    console.log('❌ ERROR: Student can access admin route (SECURITY ISSUE!)');
  }

  // Test 2: Login as admin and access admin route
  console.log('\n\nTest 2: Login as admin, attempt to access /admin/programs');
  console.log('--------------------------------------------------------');

  const adminSignInResponse = await fetch(`${baseUrl}/api/auth/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'feature143-admin@nexgeen.test',
      password: 'test123'
    }),
    redirect: 'manual'
  });

  console.log('Admin sign-in response status:', adminSignInResponse.status);

  // Get the admin session cookie
  const adminSetCookieHeader = adminSignInResponse.headers.get('set-cookie');
  let adminSessionCookie = '';
  if (adminSetCookieHeader) {
    const match = adminSetCookieHeader.match(/session=([^;]+)/);
    if (match) {
      adminSessionCookie = match[1];
      console.log('✅ Admin session cookie obtained');
    }
  }

  if (!adminSessionCookie) {
    console.log('❌ Failed to get admin session cookie');
    return;
  }

  // Now try to access /admin/programs with the admin session
  const adminPageResponse = await fetch(`${baseUrl}/admin/programs`, {
    headers: {
      'Cookie': `session=${adminSessionCookie}`
    },
    redirect: 'manual'
  });

  console.log('Admin page access response status:', adminPageResponse.status);

  if (adminPageResponse.status === 200) {
    console.log('✅ Admin CAN access admin route (expected behavior)');
    const body = await adminPageResponse.text();
    if (body.includes('Programs') && body.includes('Manage your training programs')) {
      console.log('   ✅ Admin programs page loaded correctly');
    }
  } else {
    console.log('❌ ERROR: Admin cannot access admin route');
    console.log('   Status:', adminPageResponse.status);
    console.log('   Location:', adminPageResponse.headers.get('location'));
  }

  console.log('\n=== Test Complete ===');
}

testFeature143().catch(console.error);
