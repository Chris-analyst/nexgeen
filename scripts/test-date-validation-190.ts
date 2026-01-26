// Test script to verify Feature #190: Date field validation
// This tests the API endpoint directly to verify server-side validation

async function testDateValidation() {
  const baseUrl = 'http://localhost:3000';

  console.log('='.repeat(80));
  console.log('Feature #190 Regression Test: Date Field Validation');
  console.log('='.repeat(80));
  console.log();

  // First, login to get a token
  console.log('Step 1: Logging in as test user...');
  const loginResponse = await fetch(`${baseUrl}/api/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-190-regression@example.com',
      password: 'testpass123',
    }),
  });

  if (!loginResponse.ok) {
    console.error('❌ Login failed:', await loginResponse.text());
    process.exit(1);
  }

  const loginData = await loginResponse.json();
  const token = loginData.token;
  console.log('✅ Login successful, token obtained');
  console.log();

  // Test 1: Past date should be rejected
  console.log('Test 1: Submitting consultation with PAST date (2025-01-01)');
  const pastDateResponse = await fetch(`${baseUrl}/api/consultations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: 'student',
      topic: 'Test consultation - past date',
      preferredDate: '2025-01-01',
      preferredTime: '10:00',
      durationMinutes: 30,
      notes: 'Testing past date validation',
    }),
  });

  console.log('Response status:', pastDateResponse.status);
  const pastDateData = await pastDateResponse.json();
  console.log('Response:', JSON.stringify(pastDateData, null, 2));

  if (pastDateResponse.status === 400 && pastDateData.error === 'Date must be in the future') {
    console.log('✅ PAST DATE CORRECTLY REJECTED');
  } else {
    console.log('❌ UNEXPECTED: Past date was not rejected correctly');
  }
  console.log();

  // Test 2: Today's date should be accepted
  console.log('Test 2: Submitting consultation with TODAY\'S date');
  const today = new Date();
  const todayFormatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  console.log('Using date:', todayFormatted);

  const todayResponse = await fetch(`${baseUrl}/api/consultations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: 'student',
      topic: 'Test consultation - today date',
      preferredDate: todayFormatted,
      preferredTime: '11:00',
      durationMinutes: 30,
      notes: 'Testing today date validation',
    }),
  });

  console.log('Response status:', todayResponse.status);
  const todayData = await todayResponse.json();
  console.log('Response:', JSON.stringify(todayData, null, 2));

  if (todayResponse.status === 201) {
    console.log('✅ TODAY\'S DATE CORRECTLY ACCEPTED');
  } else {
    console.log('❌ UNEXPECTED: Today\'s date was rejected');
    console.log('Error:', todayData.error || todayData.message);
  }
  console.log();

  // Test 3: Future date should be accepted
  console.log('Test 3: Submitting consultation with FUTURE date (2026-12-31)');
  const futureDateResponse = await fetch(`${baseUrl}/api/consultations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      type: 'student',
      topic: 'Test consultation - future date',
      preferredDate: '2026-12-31',
      preferredTime: '14:00',
      durationMinutes: 30,
      notes: 'Testing future date validation',
    }),
  });

  console.log('Response status:', futureDateResponse.status);
  const futureDateData = await futureDateResponse.json();
  console.log('Response:', JSON.stringify(futureDateData, null, 2));

  if (futureDateResponse.status === 201) {
    console.log('✅ FUTURE DATE CORRECTLY ACCEPTED');
  } else {
    console.log('❌ UNEXPECTED: Future date was rejected');
    console.log('Error:', futureDateData.error || futureDateData.message);
  }
  console.log();

  console.log('='.repeat(80));
  console.log('Feature #190 Regression Test Complete');
  console.log('='.repeat(80));
}

testDateValidation().catch(console.error);
