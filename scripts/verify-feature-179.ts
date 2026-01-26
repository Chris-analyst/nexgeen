#!/usr/bin/env tsx

/**
 * Feature #179 Verification: Very long search query handled
 *
 * This script verifies that:
 * 1. 500-character search queries work correctly
 * 2. 501+ character queries are rejected gracefully
 * 3. No crashes or timeouts occur
 */

const BASE_URL = 'http://localhost:3000';

async function testLongSearch(length: number): Promise<{ status: number; candidates: number; total: number; time: number }> {
  const searchQuery = 'a'.repeat(length);
  const startTime = Date.now();

  try {
    const response = await fetch(`${BASE_URL}/api/candidates?skills=${encodeURIComponent(searchQuery)}`);
    const data = await response.json();
    const endTime = Date.now();

    return {
      status: response.status,
      candidates: data.candidates?.length || 0,
      total: data.pagination?.totalCount || 0,
      time: endTime - startTime
    };
  } catch (error) {
    const endTime = Date.now();
    console.error(`Error testing ${length}-char search:`, error);
    return {
      status: 500,
      candidates: 0,
      total: 0,
      time: endTime - startTime
    };
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('Feature #179 Verification: Very Long Search Query Handled');
  console.log('='.repeat(70));
  console.log();

  // Test 1: 500 characters (should work - search executed, 0 results expected)
  console.log('Test 1: 500-character search query');
  const test1 = await testLongSearch(500);
  console.log(`  Status: ${test1.status}`);
  console.log(`  Candidates returned: ${test1.candidates}`);
  console.log(`  Total count: ${test1.total}`);
  console.log(`  Time: ${test1.time}ms`);
  const test1Pass = test1.status === 200 && Number(test1.total) === 0 && test1.time < 1000;
  console.log(`  Debug: status=${test1.status}, total=${test1.total} (type: ${typeof test1.total}), time=${test1.time}`);
  console.log(`  Debug checks: status===200=${test1.status === 200}, Number(total)===0=${Number(test1.total) === 0}, time<1000=${test1.time < 1000}`);
  console.log(`  Result: ${test1Pass ? '✅ PASS (search executed, no matches)' : '❌ FAIL'}`);
  console.log();

  // Test 2: 501 characters (should be rejected gracefully - return all candidates)
  console.log('Test 2: 501-character search query (should be rejected gracefully)');
  const test2 = await testLongSearch(501);
  console.log(`  Status: ${test2.status}`);
  console.log(`  Candidates returned: ${test2.candidates}`);
  console.log(`  Total count: ${test2.total}`);
  console.log(`  Time: ${test2.time}ms`);
  console.log(`  Result: ${test2.status === 200 && test2.total > 0 && test2.time < 1000 ? '✅ PASS (filter ignored, all candidates returned)' : '❌ FAIL'}`);
  console.log();

  // Test 3: 1000 characters (should be rejected gracefully)
  console.log('Test 3: 1000-character search query (should be rejected gracefully)');
  const test3 = await testLongSearch(1000);
  console.log(`  Status: ${test3.status}`);
  console.log(`  Candidates returned: ${test3.candidates}`);
  console.log(`  Total count: ${test3.total}`);
  console.log(`  Time: ${test3.time}ms`);
  console.log(`  Result: ${test3.status === 200 && test3.total > 0 && test3.time < 1000 ? '✅ PASS (filter ignored, all candidates returned)' : '❌ FAIL'}`);
  console.log();

  // Test 4: 5000 characters (extreme case)
  console.log('Test 4: 5000-character search query (extreme case)');
  const test4 = await testLongSearch(5000);
  console.log(`  Status: ${test4.status}`);
  console.log(`  Candidates returned: ${test4.candidates}`);
  console.log(`  Total count: ${test4.total}`);
  console.log(`  Time: ${test4.time}ms`);
  console.log(`  Result: ${test4.status === 200 && test4.total > 0 && test4.time < 1000 ? '✅ PASS (filter ignored, all candidates returned)' : '❌ FAIL'}`);
  console.log();

  // Summary
  console.log('='.repeat(70));
  console.log('SUMMARY');
  console.log('='.repeat(70));

  const allTestsPass =
    test1.status === 200 && Number(test1.total) === 0 && test1.time < 1000 &&
    test2.status === 200 && Number(test2.total) > 0 && test2.time < 1000 &&
    test3.status === 200 && Number(test3.total) > 0 && test3.time < 1000 &&
    test4.status === 200 && Number(test4.total) > 0 && test4.time < 1000;

  if (allTestsPass) {
    console.log('✅ Feature #179: PASSING');
    console.log();
    console.log('All tests completed successfully:');
    console.log('  • 500-char queries are accepted and searched (0 results for non-matching queries)');
    console.log('  • 501+ char queries are rejected gracefully (filter ignored, all candidates returned)');
    console.log('  • No crashes or timeouts');
    console.log('  • Response times < 1s');
    process.exit(0);
  } else {
    console.log('❌ Feature #179: FAILING');
    console.log();
    console.log('Some tests failed. See details above.');
    process.exit(1);
  }
}

main().catch(console.error);
