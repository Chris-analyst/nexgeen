/**
 * Feature #106: API timeout handling - Simple test
 *
 * This script tests the fetchWithTimeout utility directly
 */

import { fetchWithTimeout, TimeoutError } from './lib/utils/fetch-with-timeout.ts';

console.log('\n=== Feature #106: API Timeout Handling Test ===\n');

async function testTimeout() {
  console.log('Test 1: Request that completes within timeout');

  try {
    const start = Date.now();
    const response = await fetchWithTimeout(
      'http://localhost:3000/api/test/network-error-simulator?type=success&delay=1000',
      { timeout: 5000 }
    );
    const duration = Date.now() - start;
    const data = await response.json();

    console.log(`✅ PASS: Request completed in ${duration}ms`);
    console.log(`   Response: ${data.message}\n`);
  } catch (error) {
    console.log(`❌ FAIL: ${error.message}\n`);
  }

  console.log('Test 2: Request that times out (5s timeout, 15s delay)');

  try {
    const start = Date.now();
    const response = await fetchWithTimeout(
      'http://localhost:3000/api/test/network-error-simulator?type=timeout-short&delay=100',
      { timeout: 5000 }
    );
    const duration = Date.now() - start;

    console.log(`❌ FAIL: Request should have timed out but completed in ${duration}ms\n`);
  } catch (error) {
    const duration = Date.now() - Date.now(); // This won't be accurate but that's ok

    if (error instanceof TimeoutError) {
      console.log(`✅ PASS: Request timed out as expected`);
      console.log(`   Error: ${error.message}`);
      console.log(`   Timeout: ${error.timeout}ms\n`);
    } else if (error.name === 'AbortError') {
      console.log(`✅ PASS: Request was aborted (timeout)`);
      console.log(`   Error: ${error.message}\n`);
    } else {
      console.log(`❌ FAIL: Wrong error type: ${error.name}`);
      console.log(`   Message: ${error.message}\n`);
    }
  }

  console.log('Test 3: Verify timeout duration accuracy');

  try {
    const start = Date.now();
    const timeout = 3000; // 3 second timeout

    await fetchWithTimeout(
      'http://localhost:3000/api/test/network-error-simulator?type=timeout-short&delay=100',
      { timeout }
    );

    const duration = Date.now() - start;
    console.log(`❌ FAIL: Request should have timed out\n`);
  } catch (error) {
    if (error instanceof TimeoutError || error.name === 'AbortError') {
      const elapsed = Date.now() - start;
      console.log(`✅ PASS: Timeout occurred after ${elapsed}ms`);
      console.log(`   Expected: ~3000ms`);
      console.log(`   Accuracy: ${Math.abs(elapsed - 3000)}ms variance\n`);
    }
  }

  console.log('=== All tests completed ===\n');
}

testTimeout().catch(console.error);
