#!/usr/bin/env tsx

/**
 * Direct API test for Feature #179
 */

async function testApi(query: string) {
  const url = `http://localhost:3000/api/candidates${query}`;
  console.log(`Testing: ${url}`);

  try {
    const response = await fetch(url);
    const data = await response.json();

    console.log(`  Status: ${response.status}`);
    console.log(`  Candidates: ${data.candidates?.length || 0}`);
    console.log(`  Total count: ${data.pagination?.totalCount || 0}`);
    console.log();
  } catch (error) {
    console.log(`  Error: ${error}`);
    console.log();
  }
}

async function main() {
  console.log('Direct API Tests for Feature #179');
  console.log('=' .repeat(70));
  console.log();

  // Test 1: No filter (should return all)
  await testApi('');

  // Test 2: 500-char search (should search and return 0)
  const search500 = 'a'.repeat(500);
  await testApi(`?skills=${encodeURIComponent(search500)}`);

  // Test 3: 501-char search (should return all candidates because filter is ignored)
  const search501 = 'a'.repeat(501);
  await testApi(`?skills=${encodeURIComponent(search501)}`);
}

main().catch(console.error);
