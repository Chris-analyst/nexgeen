async function testVerificationAPI() {
  // Test 1: Invalid token
  console.log('=== Test 1: Invalid Token ===');
  try {
    const response1 = await fetch('http://localhost:3000/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'invalid-token' })
    });
    const data1 = await response1.json();
    console.log('Status:', response1.status);
    console.log('Response:', data1);
  } catch (error) {
    console.error('Error:', error);
  }

  // Test 2: Missing token
  console.log('\n=== Test 2: Missing Token ===');
  try {
    const response2 = await fetch('http://localhost:3000/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const data2 = await response2.json();
    console.log('Status:', response2.status);
    console.log('Response:', data2);
  } catch (error) {
    console.error('Error:', error);
  }

  // Test 3: Malformed token
  console.log('\n=== Test 3: Malformed Token ===');
  try {
    const response3 = await fetch('http://localhost:3000/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'eyJhbGciOiJIUzI1NiJ9.invalid' })
    });
    const data3 = await response3.json();
    console.log('Status:', response3.status);
    console.log('Response:', data3);
  } catch (error) {
    console.error('Error:', error);
  }
}

testVerificationAPI();
