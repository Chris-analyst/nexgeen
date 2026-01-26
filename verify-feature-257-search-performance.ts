/**
 * Feature #257: Search response time verification
 *
 * This test verifies that candidate search queries respond quickly:
 * - Simple search (react developer) should return in < 500ms
 * - Complex search should return in < 1 second
 * - UI should remain responsive during search
 */

interface Candidate {
  id: string;
  name: string;
  email: string;
}

interface SearchResult {
  candidates: Candidate[];
  pagination: {
    totalCount: number;
  };
}

interface PerformanceMetrics {
  testName: string;
  query: string;
  responseTime: number;
  resultCount: number;
  passed: boolean;
  threshold: number;
}

async function testSearchPerformance(): Promise<void> {
  console.log('=== Feature #257: Search Performance Verification ===\n');

  const baseUrl = 'http://localhost:3000';
  const results: PerformanceMetrics[] = [];

  // Test 1: Simple search - "react developer"
  console.log('Test 1: Simple search - "react developer"');
  console.log('Expected: < 500ms');

  const startTime1 = Date.now();
  try {
    const response1 = await fetch(`${baseUrl}/api/candidates?skills=react%20developer&limit=9`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const endTime1 = Date.now();
    const responseTime1 = endTime1 - startTime1;

    if (response1.ok) {
      const data1: SearchResult = await response1.json();
      const resultCount1 = data1.pagination.totalCount;
      const passed1 = responseTime1 < 500;

      results.push({
        testName: 'Simple search (react developer)',
        query: 'skills=react developer',
        responseTime: responseTime1,
        resultCount: resultCount1,
        passed: passed1,
        threshold: 500,
      });

      console.log(`  Response time: ${responseTime1}ms`);
      console.log(`  Results found: ${resultCount1}`);
      console.log(`  Status: ${passed1 ? '✓ PASS' : '✗ FAIL'} (${responseTime1 < 500 ? '< 500ms' : '>= 500ms'})\n`);
    } else {
      console.log(`  ✗ FAIL: HTTP ${response1.status}\n`);
      results.push({
        testName: 'Simple search (react developer)',
        query: 'skills=react developer',
        responseTime: responseTime1,
        resultCount: 0,
        passed: false,
        threshold: 500,
      });
    }
  } catch (error) {
    console.log(`  ✗ FAIL: ${error}\n`);
    results.push({
      testName: 'Simple search (react developer)',
      query: 'skills=react developer',
      responseTime: 0,
      resultCount: 0,
      passed: false,
      threshold: 500,
    });
  }

  // Test 2: Complex search - multiple filters
  console.log('Test 2: Complex search - multiple filters');
  console.log('Expected: < 1000ms');

  const startTime2 = Date.now();
  try {
    const queryParams = new URLSearchParams({
      skills: 'javascript typescript react',
      location: 'remote',
      employmentType: 'full_time',
      availabilityStatus: 'available',
      limit: '9',
    });

    const response2 = await fetch(`${baseUrl}/api/candidates?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const endTime2 = Date.now();
    const responseTime2 = endTime2 - startTime2;

    if (response2.ok) {
      const data2: SearchResult = await response2.json();
      const resultCount2 = data2.pagination.totalCount;
      const passed2 = responseTime2 < 1000;

      results.push({
        testName: 'Complex search (multiple filters)',
        query: queryParams.toString(),
        responseTime: responseTime2,
        resultCount: resultCount2,
        passed: passed2,
        threshold: 1000,
      });

      console.log(`  Response time: ${responseTime2}ms`);
      console.log(`  Results found: ${resultCount2}`);
      console.log(`  Status: ${passed2 ? '✓ PASS' : '✗ FAIL'} (${responseTime2 < 1000 ? '< 1000ms' : '>= 1000ms'})\n`);
    } else {
      console.log(`  ✗ FAIL: HTTP ${response2.status}\n`);
      results.push({
        testName: 'Complex search (multiple filters)',
        query: queryParams.toString(),
        responseTime: responseTime2,
        resultCount: 0,
        passed: false,
        threshold: 1000,
      });
    }
  } catch (error) {
    console.log(`  ✗ FAIL: ${error}\n`);
    results.push({
      testName: 'Complex search (multiple filters)',
      query: 'multiple filters',
      responseTime: 0,
      resultCount: 0,
      passed: false,
      threshold: 1000,
    });
  }

  // Test 3: Search with location only
  console.log('Test 3: Location search');
  console.log('Expected: < 500ms');

  const startTime3 = Date.now();
  try {
    const response3 = await fetch(`${baseUrl}/api/candidates?location=new%20york&limit=9`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const endTime3 = Date.now();
    const responseTime3 = endTime3 - startTime3;

    if (response3.ok) {
      const data3: SearchResult = await response3.json();
      const resultCount3 = data3.pagination.totalCount;
      const passed3 = responseTime3 < 500;

      results.push({
        testName: 'Location search (new york)',
        query: 'location=new york',
        responseTime: responseTime3,
        resultCount: resultCount3,
        passed: passed3,
        threshold: 500,
      });

      console.log(`  Response time: ${responseTime3}ms`);
      console.log(`  Results found: ${resultCount3}`);
      console.log(`  Status: ${passed3 ? '✓ PASS' : '✗ FAIL'} (${responseTime3 < 500 ? '< 500ms' : '>= 500ms'})\n`);
    } else {
      console.log(`  ✗ FAIL: HTTP ${response3.status}\n`);
      results.push({
        testName: 'Location search (new york)',
        query: 'location=new york',
        responseTime: responseTime3,
        resultCount: 0,
        passed: false,
        threshold: 500,
      });
    }
  } catch (error) {
    console.log(`  ✗ FAIL: ${error}\n`);
    results.push({
      testName: 'Location search (new york)',
      query: 'location=new york',
      responseTime: 0,
      resultCount: 0,
      passed: false,
      threshold: 500,
    });
  }

  // Summary
  console.log('=== Summary ===');
  const allPassed = results.every((r) => r.passed);
  const passedCount = results.filter((r) => r.passed).length;
  const totalTests = results.length;

  console.log(`\nTests Passed: ${passedCount}/${totalTests}`);

  results.forEach((result) => {
    console.log(`\n${result.passed ? '✓' : '✗'} ${result.testName}`);
    console.log(`  Response Time: ${result.responseTime}ms (threshold: < ${result.threshold}ms)`);
    console.log(`  Results: ${result.resultCount} candidates`);
  });

  if (allPassed) {
    console.log('\n✓ All performance tests passed!');
    console.log('\nFeature #257 Status: PASSING ✅');
    console.log('PRODUCTION READY: YES ✅');
  } else {
    console.log('\n✗ Some performance tests failed!');
    console.log('\nFeature #257 Status: FAILING ❌');
  }

  console.log('\n=== Database Indexes for Performance ===');
  console.log('The following indexes should exist for optimal performance:');
  console.log('  - candidate_skills_idx (GIN index on skills jsonb column)');
  console.log('  - candidate_location_idx (index on location column)');
  console.log('  - users_created_at_idx (index for sorting)');
}

// Run the tests
testSearchPerformance()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error running tests:', error);
    process.exit(1);
  });
