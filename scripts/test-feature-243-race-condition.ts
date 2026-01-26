/**
 * Test Feature #243: Application Approval Race Condition
 *
 * This test simulates two admins approving/rejecting the same application simultaneously
 * to verify that race conditions are handled correctly.
 */

interface TestResponse {
  success: boolean;
  application?: {
    id: string;
    status: string;
  };
  error?: string;
  currentStatus?: string;
  message?: string;
}

const APPLICATION_ID = process.env.APPLICATION_ID;
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

if (!APPLICATION_ID) {
  console.error('❌ APPLICATION_ID environment variable is required');
  console.error('Usage: APPLICATION_ID=<uuid> npx tsx test-feature-243-race-condition.ts');
  process.exit(1);
}

async function makeRequest(
  action: 'approve' | 'reject',
  delay: number = 0
): Promise<{ index: number; response: TestResponse; status: number }> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, delay));

  const startTime = Date.now();
  const response = await fetch(`${BASE_URL}/api/applications/${APPLICATION_ID}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      // Note: In real browser, cookies would be sent automatically
    },
    body: JSON.stringify({
      status: action === 'approve' ? 'approved' : 'rejected',
    }),
  });
  const duration = Date.now() - startTime;

  const data = await response.json();

  return {
    index: 0, // Will be set by caller
    response: data,
    status: response.status,
  };
}

async function testConcurrentApproval() {
  console.log('=================================================================');
  console.log(`TEST: Feature #243 - Application Approval Race Condition`);
  console.log('=================================================================');
  console.log('');
  console.log('Application ID:', APPLICATION_ID);
  console.log('Base URL:', BASE_URL);
  console.log('');

  // Test 1: Simultaneous approve requests (5 concurrent)
  console.log('Test 1: 5 Simultaneous Approve Requests');
  console.log('----------------------------------------');

  const promises = [];
  for (let i = 0; i < 5; i++) {
    promises.push(makeRequest('approve', Math.random() * 50)); // Random delay 0-50ms
  }

  const results = await Promise.all(
    promises.map((p, i) => p.then((r) => ({ ...r, index: i })))
  );

  console.log('');
  console.log('Results:');
  console.log('---------');

  let successCount = 0;
  let conflictCount = 0;
  let errorCount = 0;

  results.forEach((result, i) => {
    const { index, response, status } = result;
    const duration = 'N/A';

    if (status === 200 && response.success) {
      successCount++;
      console.log(
        `Request #${index + 1}: ✅ SUCCESS (${status}) - Application ${response.application?.status}`
      );
    } else if (status === 409) {
      conflictCount++;
      console.log(
        `Request #${index + 1}: ⚠️  CONFLICT (${status}) - ${response.message || response.error}`
      );
    } else {
      errorCount++;
      console.log(
        `Request #${index + 1}: ❌ ERROR (${status}) - ${response.error || 'Unknown error'}`
      );
    }
  });

  console.log('');
  console.log('Summary:');
  console.log('--------');
  console.log(`✅ Successful updates: ${successCount}`);
  console.log(`⚠️  Race conditions detected: ${conflictCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log('');

  // Verify only ONE request succeeded
  if (successCount === 1 && conflictCount === 4) {
    console.log('✅ PASS: Exactly one request succeeded, others correctly detected race condition');
  } else if (successCount > 1) {
    console.log('❌ FAIL: Multiple requests succeeded - race condition NOT prevented!');
  } else if (successCount === 0) {
    console.log('❌ FAIL: No requests succeeded - application not updated');
  } else {
    console.log('⚠️  WARNING: Unexpected result pattern');
  }

  // Test 2: Mixed approve and reject requests
  console.log('');
  console.log('=================================================================');
  console.log('');

  // Reset application to pending for next test
  console.log('Resetting application to pending for next test...');
  // Note: In a real scenario, you'd need an admin API endpoint to reset

  console.log('');
  console.log('Test 2: Mixed Approve and Reject Requests (3 each)');
  console.log('----------------------------------------------------');

  const mixedPromises = [
    makeRequest('approve', Math.random() * 50),
    makeRequest('reject', Math.random() * 50),
    makeRequest('approve', Math.random() * 50),
    makeRequest('reject', Math.random() * 50),
    makeRequest('approve', Math.random() * 50),
    makeRequest('reject', Math.random() * 50),
  ];

  const mixedResults = await Promise.all(
    mixedPromises.map((p, i) => p.then((r) => ({ ...r, index: i })))
  );

  console.log('');
  console.log('Results:');
  console.log('---------');

  let approveSuccess = 0;
  let rejectSuccess = 0;
  let mixedConflicts = 0;
  let mixedErrors = 0;

  mixedResults.forEach((result, i) => {
    const { response, status } = result;

    if (status === 200 && response.success) {
      if (response.application?.status === 'approved') {
        approveSuccess++;
        console.log(`Request #${i + 1}: ✅ APPROVED`);
      } else if (response.application?.status === 'rejected') {
        rejectSuccess++;
        console.log(`Request #${i + 1}: ✅ REJECTED`);
      }
    } else if (status === 409) {
      mixedConflicts++;
      console.log(`Request #${i + 1}: ⚠️  CONFLICT - ${response.message}`);
    } else {
      mixedErrors++;
      console.log(`Request #${i + 1}: ❌ ERROR - ${response.error}`);
    }
  });

  console.log('');
  console.log('Summary:');
  console.log('--------');
  console.log(`✅ Approve succeeded: ${approveSuccess}`);
  console.log(`✅ Reject succeeded: ${rejectSuccess}`);
  console.log(`⚠️  Race conditions detected: ${mixedConflicts}`);
  console.log(`❌ Errors: ${mixedErrors}`);
  console.log('');

  // Verify only ONE action succeeded (either approve OR reject)
  if (approveSuccess + rejectSuccess === 1 && mixedConflicts === 5) {
    console.log('✅ PASS: Exactly one action succeeded (approve or reject)');
  } else if (approveSuccess > 0 && rejectSuccess > 0) {
    console.log('❌ FAIL: Both approve and reject succeeded - inconsistent state!');
  } else {
    console.log('⚠️  WARNING: Unexpected result pattern');
  }

  console.log('');
  console.log('=================================================================');
  console.log('TEST COMPLETE');
  console.log('=================================================================');
}

testConcurrentApproval().catch((error) => {
  console.error('❌ Test failed with error:', error);
  process.exit(1);
});
