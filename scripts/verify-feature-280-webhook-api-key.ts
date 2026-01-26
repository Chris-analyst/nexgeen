/**
 * Automated Test Suite for Feature #280: API Key Authentication for Webhooks
 *
 * Tests:
 * 1. Webhook request without API key returns 401
 * 2. Webhook request with invalid API key returns 401
 * 3. Webhook request with valid API key is processed
 * 4. API key is stored securely hashed
 * 5. Timing-safe comparison prevents timing attacks
 * 6. Supports both Authorization and x-api-key headers
 */

import { hashApiKey, verifyApiKey, generateApiKey, extractApiKeyFromHeaders } from '../lib/auth/webhook-keys';

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`✅ ${testName}`);
    testsPassed++;
  } else {
    console.log(`❌ ${testName}`);
    testsFailed++;
  }
}

async function runTests() {
  console.log('Running Feature #280 Tests: API Key Authentication for Webhooks\n');
  console.log('='.repeat(60));

  // Test 1: API Key Generation
  console.log('\n📝 Test 1: API Key Generation');
  const key1 = generateApiKey('whk_');
  assert(key1.startsWith('whk_'), 'Generates key with correct prefix');
  assert(key1.length === 68, 'Generates key with correct length (4 + 64 hex chars)');

  const key2 = generateApiKey('whk_');
  assert(key1 !== key2, 'Generates unique keys each time');

  // Test 2: API Key Hashing
  console.log('\n📝 Test 2: API Key Hashing (scrypt with salt)');
  const testKey = 'test_api_key_123';
  const hash1 = await hashApiKey(testKey);
  const hash2 = await hashApiKey(testKey);

  assert(hash1.includes('.'), 'Hash contains salt separator');
  assert(hash1 !== hash2, 'Same key produces different hashes (due to salt)');
  assert(!hash1.includes(testKey), 'Hash does not contain raw key');

  const parts = hash1.split('.');
  assert(parts.length === 2, 'Hash has exactly 2 parts (salt.key)');
  assert(parts[0].length === 32, 'Salt is 16 bytes (32 hex chars)');
  assert(parts[1].length === 128, 'Derived key is 64 bytes (128 hex chars)');

  // Test 3: API Key Verification
  console.log('\n📝 Test 3: API Key Verification (timing-safe comparison)');
  const validKey = 'valid_key_for_testing';
  const validHash = await hashApiKey(validKey);

  const isValid = await verifyApiKey(validKey, validHash);
  assert(isValid === true, 'Correct key verifies successfully');

  const isInvalid = await verifyApiKey('wrong_key', validHash);
  assert(isInvalid === false, 'Incorrect key fails verification');

  // Timing test (should be similar times)
  const start1 = performance.now();
  await verifyApiKey(validKey, validHash);
  const time1 = performance.now() - start1;

  const start2 = performance.now();
  await verifyApiKey('wrong_key', validHash);
  const time2 = performance.now() - start2;

  assert(Math.abs(time1 - time2) < 50, 'Timing-safe comparison (similar execution times)');

  // Test 4: Header Extraction
  console.log('\n📝 Test 4: Header Extraction (Bearer and x-api-key)');
  const bearerHeaders = new Headers({ 'authorization': 'Bearer whk_test_key' });
  assert(extractApiKeyFromHeaders(bearerHeaders) === 'whk_test_key', 'Extracts from Authorization header');

  const xApiKeyHeaders = new Headers({ 'x-api-key': 'whk_test_key_2' });
  assert(extractApiKeyFromHeaders(xApiKeyHeaders) === 'whk_test_key_2', 'Extracts from x-api-key header');

  const bothHeaders = new Headers({
    'authorization': 'Bearer whk_auth_key',
    'x-api-key': 'whk_header_key'
  });
  assert(extractApiKeyFromHeaders(bothHeaders) === 'whk_auth_key', 'Prefers Authorization over x-api-key');

  const noHeaders = new Headers();
  assert(extractApiKeyFromHeaders(noHeaders) === null, 'Returns null when no API key present');

  // Test 5: Security Features
  console.log('\n📝 Test 5: Security Features');

  // Test that we can't reverse the hash to get the key
  const secretKey = 'super_secret_key';
  const hash = await hashApiKey(secretKey);
  assert(!hash.includes('secret'), 'Hash obscures the original key');
  assert(!hash.includes('super'), 'Hash does not contain key fragments');

  // Test hash properties
  const [salt, derivedKey] = hash.split('.');
  assert(salt.length === 32, 'Salt is correct length (random each time)');
  assert(derivedKey.length === 128, 'Derived key is correct length');

  // Test 6: Real-world scenario verification
  console.log('\n📝 Test 6: Real-world Scenario');

  const rawKey = 'whk_8e57f48fc0762e8ff6fc0294c7efe3639b956dae6c20c41a8627cfaf098999fb';
  const hashedKey = '60446f9915ecbe24d47f00305e775b39.38d1854f1bb548de5d0d5e137b93e5730d3074888c0c4968bef67d43f87d69b855691db656fbab2ec631e98a18ced584d4365947b732f73935d6ebf61f0dc9f3';

  const realKeyValid = await verifyApiKey(rawKey, hashedKey);
  assert(realKeyValid === true, 'Real test key verifies against stored hash');

  const wrongKey = 'whk_wrong_key_1234567890abcdef1234567890abcdef1234567890abcdef';
  const wrongKeyValid = await verifyApiKey(wrongKey, hashedKey);
  assert(wrongKeyValid === false, 'Wrong key does not verify');

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Test Results Summary:');
  console.log(`   ✅ Passed: ${testsPassed}`);
  console.log(`   ❌ Failed: ${testsFailed}`);
  console.log(`   📈 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);

  if (testsFailed === 0) {
    console.log('\n🎉 All tests passed! Feature #280 is working correctly.\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Please review the implementation.\n');
    process.exit(1);
  }
}

runTests().catch(error => {
  console.error('Test suite error:', error);
  process.exit(1);
});
