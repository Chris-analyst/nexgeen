/**
 * Simple test script to verify race condition prevention
 * This makes 5 concurrent approve requests to the same application
 */

const APPLICATION_ID = process.argv[2];

if (!APPLICATION_ID) {
  console.log('Usage: npx tsx test-243-api.ts <application_id>');
  console.log('');
  console.log('To get an application ID, visit http://localhost:3000/admin/applications');
  console.log('and inspect the page or use browser dev tools.');
  process.exit(1);
}

const BASE_URL = 'http://localhost:3000';

async function testConcurrentApproval() {
  console.log('Testing Race Condition Prevention for Feature #243');
  console.log('=====================================================');
  console.log('Application ID:', APPLICATION_ID);
  console.log('');

  // Make 5 concurrent approve requests
  const promises = Array.from({ length: 5 }, (_, i) =>
    fetch(`${BASE_URL}/api/applications/${APPLICATION_ID}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'approved' }),
    }).then(async (r) => ({
      index: i,
      status: r.status,
      data: await r.json(),
    }))
  );

  const startTime = Date.now();
  const results = await Promise.all(promises);
  const duration = Date.now() - startTime;

  console.log('All requests completed in', duration, 'ms');
  console.log('');
  console.log('Results:');
  console.log('--------');

  let successCount = 0;
  let conflictCount = 0;
  let errorCount = 0;

  results.forEach((r) => {
    if (r.status === 200 && r.data.success) {
      successCount++;
      console.log(`Request #${r.index + 1}: ✅ SUCCESS (200)`);
    } else if (r.status === 409) {
      conflictCount++;
      console.log(`Request #${r.index + 1}: ⚠️  CONFLICT (409) - ${r.data.message}`);
    } else {
      errorCount++;
      console.log(`Request #${r.index + 1}: ❌ ERROR (${r.status}) - ${r.data.error || 'Unknown'}`);
    }
  });

  console.log('');
  console.log('Summary:');
  console.log('--------');
  console.log(`✅ Successful updates: ${successCount}`);
  console.log(`⚠️  Race conditions detected: ${conflictCount}`);
  console.log(`❌ Other errors: ${errorCount}`);
  console.log('');

  // Verify test passed
  if (successCount === 1 && conflictCount === 4) {
    console.log('✅ TEST PASSED: Race condition prevented!');
    console.log('   Exactly 1 request succeeded, 4 detected conflicts.');
    process.exit(0);
  } else if (successCount > 1) {
    console.log('❌ TEST FAILED: Multiple requests succeeded!');
    console.log('   Race condition was NOT prevented.');
    process.exit(1);
  } else if (successCount === 0) {
    console.log('❌ TEST FAILED: No requests succeeded!');
    process.exit(1);
  } else {
    console.log('⚠️  TEST WARNING: Unexpected result');
    process.exit(1);
  }
}

testConcurrentApproval().catch((err) => {
  console.error('Test failed with error:', err);
  process.exit(1);
});
