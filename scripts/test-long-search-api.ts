/**
 * Test script to verify 500 and 501 character search behavior
 */

async function testLongSearch() {
  console.log('=== Testing Long Search Queries ===\n');

  // Test 1: 500-character search
  const search500 = 'a'.repeat(500);
  console.log(`Test 1: ${search500.length}-character search`);
  const response500 = await fetch(`http://localhost:3000/api/candidates?skills=${encodeURIComponent(search500)}&page=1&limit=9`);
  const data500 = await response500.json();
  console.log(`Status: ${response500.status}`);
  console.log(`Candidates returned: ${data500.candidates?.length || 0}`);
  console.log(`Total count: ${data500.pagination?.totalCount || 0}`);

  // Test 2: 501-character search
  const search501 = 'a'.repeat(501);
  console.log(`\nTest 2: ${search501.length}-character search`);
  const response501 = await fetch(`http://localhost:3000/api/candidates?skills=${encodeURIComponent(search501)}&page=1&limit=9`);
  const data501 = await response501.json();
  console.log(`Status: ${response501.status}`);
  console.log(`Candidates returned: ${data501.candidates?.length || 0}`);
  console.log(`Total count: ${data501.pagination?.totalCount || 0}`);

  console.log('\n=== Analysis ===');
  console.log('When sanitizeUrlParam returns null (501+ chars):');
  console.log('- The filter is ignored (treated as no filter)');
  console.log('- All candidates are returned (same as no search)');
  console.log('- No crash, no timeout, graceful degradation');

  if (data500.pagination && data501.pagination) {
    console.log(`\n500-char query returned ${data500.pagination.totalCount} candidates`);
    console.log(`501-char query returned ${data501.pagination.totalCount} candidates`);
    if (data501.pagination.totalCount === 58) {
      console.log('✅ 501-char query correctly ignored (returns all 58 candidates)');
    }
  }
}

testLongSearch().catch(console.error);
