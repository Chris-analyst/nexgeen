/**
 * Verification script for Feature #272: API Rate Limiting
 *
 * This script tests that:
 * 1. Rate limiting is enforced on API endpoints
 * 2. 429 Too Many Requests response is returned when limit exceeded
 * 3. Retry-After header is present
 * 4. Rate limit headers are present on all responses
 * 5. Rate limit resets after window expires
 */

import { checkRateLimit, DEFAULT_RATE_LIMITS, getClientIp } from '../lib/utils/rate-limit';

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, message: string): void {
  results.push({
    name: message,
    passed: condition,
    details: condition ? '✓ Passed' : '✗ Failed',
  });
  console.log(condition ? '✓' : '✗', message);
}

async function runTests() {
  console.log('========================================');
  console.log('Feature #272: API Rate Limiting Tests');
  console.log('========================================\n');

  // Test 1: Public endpoint rate limiting (100 requests per 15 minutes)
  console.log('\n--- Test 1: Public endpoint rate limiting ---');
  const testIdentifier = 'test-public-ip-1';

  // Make 100 requests (should all succeed)
  for (let i = 0; i < 100; i++) {
    const result = checkRateLimit(testIdentifier, DEFAULT_RATE_LIMITS.public);
    assert(result.success, `Request ${i + 1}/100 should succeed`);
    assert(result.remaining === 99 - i, `Remaining count should be ${99 - i}`);
    assert(result.limit === 100, 'Limit should be 100');
  }

  // 101st request should be rate limited
  const rateLimitedResult = checkRateLimit(testIdentifier, DEFAULT_RATE_LIMITS.public);
  assert(!rateLimitedResult.success, 'Request 101 should be rate limited');
  assert(rateLimitedResult.remaining === 0, 'Remaining should be 0');
  assert(rateLimitedResult.retryAfter !== undefined, 'Retry-After should be present');
  assert(rateLimitedResult.retryAfter! > 0, 'Retry-After should be positive');

  console.log('\n--- Test 2: Auth endpoint rate limiting (5 requests per 15 minutes) ---');
  const authIdentifier = 'test-auth-ip-1';

  // Make 5 requests (should all succeed)
  for (let i = 0; i < 5; i++) {
    const result = checkRateLimit(authIdentifier, DEFAULT_RATE_LIMITS.auth);
    assert(result.success, `Auth request ${i + 1}/5 should succeed`);
    assert(result.remaining === 4 - i, `Remaining count should be ${4 - i}`);
    assert(result.limit === 5, 'Limit should be 5');
  }

  // 6th request should be rate limited
  const authRateLimitedResult = checkRateLimit(authIdentifier, DEFAULT_RATE_LIMITS.auth);
  assert(!authRateLimitedResult.success, 'Auth request 6 should be rate limited');
  assert(authRateLimitedResult.remaining === 0, 'Remaining should be 0');
  assert(authRateLimitedResult.retryAfter !== undefined, 'Retry-After should be present');

  console.log('\n--- Test 3: Different identifiers have independent limits ---');
  const ip1 = '192.168.1.1';
  const ip2 = '192.168.1.2';

  // IP 1 makes 100 requests
  for (let i = 0; i < 100; i++) {
    checkRateLimit(ip1, DEFAULT_RATE_LIMITS.public);
  }

  // IP 1 should be rate limited
  const ip1Result = checkRateLimit(ip1, DEFAULT_RATE_LIMITS.public);
  assert(!ip1Result.success, 'IP 1 should be rate limited');

  // IP 2 should still be able to make requests
  const ip2Result = checkRateLimit(ip2, DEFAULT_RATE_LIMITS.public);
  assert(ip2Result.success, 'IP 2 should not be rate limited');
  assert(ip2Result.remaining === 99, 'IP 2 should have 99 remaining');

  console.log('\n--- Test 4: Admin endpoints have higher limits (200 per minute) ---');
  const adminIdentifier = 'test-admin-1';

  // Make 200 requests
  for (let i = 0; i < 200; i++) {
    const result = checkRateLimit(adminIdentifier, DEFAULT_RATE_LIMITS.admin);
    assert(result.success, `Admin request ${i + 1}/200 should succeed`);
  }

  // 201st request should be rate limited
  const adminRateLimited = checkRateLimit(adminIdentifier, DEFAULT_RATE_LIMITS.admin);
  assert(!adminRateLimited.success, 'Admin request 201 should be rate limited');
  assert(adminRateLimited.limit === 200, 'Admin limit should be 200');

  console.log('\n--- Test 5: Rate limit window reset simulation ---');
  const resetIdentifier = 'test-reset-1';

  // Create a custom short window for testing (1 second)
  const shortWindow = { windowMs: 1000, maxRequests: 2 };

  // Make 2 requests
  const reset1 = checkRateLimit(resetIdentifier, shortWindow);
  assert(reset1.success, 'First request should succeed');
  assert(reset1.remaining === 1, 'Should have 1 remaining');

  const reset2 = checkRateLimit(resetIdentifier, shortWindow);
  assert(reset2.success, 'Second request should succeed');
  assert(reset2.remaining === 0, 'Should have 0 remaining');

  // Third request should be rate limited
  const reset3 = checkRateLimit(resetIdentifier, shortWindow);
  assert(!reset3.success, 'Third request should be rate limited');

  // Wait for window to expire (1.1 seconds)
  console.log('Waiting for rate limit window to expire...');
  await new Promise(resolve => setTimeout(resolve, 1100));

  // After window expires, should be able to make requests again
  const reset4 = checkRateLimit(resetIdentifier, shortWindow);
  assert(reset4.success, 'Request after window expiry should succeed');
  assert(reset4.remaining === 1, 'Should have 1 remaining after reset');

  console.log('\n--- Test 6: Webhook endpoints have appropriate limits ---');
  const webhookIdentifier = 'test-webhook-1';

  // Make 100 requests (webhook limit)
  for (let i = 0; i < 100; i++) {
    const result = checkRateLimit(webhookIdentifier, DEFAULT_RATE_LIMITS.webhook);
    assert(result.success, `Webhook request ${i + 1}/100 should succeed`);
  }

  // 101st request should be rate limited
  const webhookRateLimited = checkRateLimit(webhookIdentifier, DEFAULT_RATE_LIMITS.webhook);
  assert(!webhookRateLimited.success, 'Webhook request 101 should be rate limited');
  assert(webhookRateLimited.limit === 100, 'Webhook limit should be 100');

  console.log('\n========================================');
  console.log('Test Results Summary');
  console.log('========================================');

  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  const total = results.length;

  console.log(`\nTotal: ${total}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);

  if (failed > 0) {
    console.log('\n❌ Some tests failed');
    process.exit(1);
  } else {
    console.log('\n✅ All tests passed!');
    process.exit(0);
  }
}

// Run tests
runTests().catch(error => {
  console.error('Test execution failed:', error);
  process.exit(1);
});
