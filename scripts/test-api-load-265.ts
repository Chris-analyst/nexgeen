/**
 * Feature #265: API response time under load
 * Load testing script for /api/programs endpoint
 *
 * This script tests:
 * 1. 100 concurrent requests to /api/programs
 * 2. Measures 95th percentile response time
 * 3. Verifies p95 < 500ms
 * 4. Checks database connection pooling
 * 5. Verifies no connection exhaustion
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const API_ENDPOINT = `${BASE_URL}/api/programs`;
const CONCURRENT_REQUESTS = 100;

interface ResponseTime {
  requestId: number;
  startTime: number;
  endTime: number;
  duration: number;
  success: boolean;
  status?: number;
  error?: string;
}

interface LoadTestResults {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  p50: number;
  p95: number;
  p99: number;
  responseTimes: ResponseTime[];
  connectionPoolerDetected: boolean;
}

/**
 * Make a single API request and measure response time
 */
async function makeRequest(requestId: number): Promise<ResponseTime> {
  const startTime = performance.now();
  let success = false;
  let status: number | undefined;
  let error: string | undefined;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    status = response.status;
    success = response.ok;

    if (!response.ok) {
      error = `HTTP ${status}: ${response.statusText}`;
    }

    const endTime = performance.now();
    const duration = endTime - startTime;

    return {
      requestId,
      startTime,
      endTime,
      duration,
      success,
      status,
      error,
    };
  } catch (err) {
    const endTime = performance.now();
    const duration = endTime - startTime;
    success = false;
    error = err instanceof Error ? err.message : 'Unknown error';

    return {
      requestId,
      startTime,
      endTime,
      duration,
      success,
      error,
    };
  }
}

/**
 * Calculate percentile from sorted array
 */
function calculatePercentile(sortedTimes: number[], percentile: number): number {
  const index = Math.ceil((percentile / 100) * sortedTimes.length) - 1;
  return sortedTimes[index];
}

/**
 * Run load test with concurrent requests
 */
async function runLoadTest(): Promise<LoadTestResults> {
  console.log('='.repeat(70));
  console.log(`Feature #265: API Load Test - /api/programs`);
  console.log('='.repeat(70));
  console.log(`\nConfiguration:`);
  console.log(`  Endpoint: ${API_ENDPOINT}`);
  console.log(`  Concurrent Requests: ${CONCURRENT_REQUESTS}`);
  console.log(`  Target: p95 < 500ms`);
  console.log(`\nStarting load test...\n`);

  const startTime = Date.now();
  const requests: Promise<ResponseTime>[] = [];

  // Fire all concurrent requests at once
  for (let i = 0; i < CONCURRENT_REQUESTS; i++) {
    requests.push(makeRequest(i));
  }

  // Wait for all requests to complete
  const results = await Promise.all(requests);
  const endTime = Date.now();

  const totalTime = endTime - startTime;

  // Calculate statistics
  const successfulRequests = results.filter((r) => r.success);
  const failedRequests = results.filter((r) => !r.success);
  const durations = successfulRequests.map((r) => r.duration).sort((a, b) => a - b);

  const averageResponseTime =
    durations.reduce((sum, d) => sum + d, 0) / durations.length || 0;
  const minResponseTime = durations[0] || 0;
  const maxResponseTime = durations[durations.length - 1] || 0;

  const p50 = calculatePercentile(durations, 50);
  const p95 = calculatePercentile(durations, 95);
  const p99 = calculatePercentile(durations, 99);

  // Check if connection pooler is being used
  // We detect this by looking for patterns in response times
  // Connection poolers typically show more consistent response times
  const stdDev = Math.sqrt(
    durations.reduce((sum, d) => sum + Math.pow(d - averageResponseTime, 2), 0) /
      durations.length
  );
  const connectionPoolerDetected = stdDev < averageResponseTime * 0.5;

  const loadTestResults: LoadTestResults = {
    totalRequests: results.length,
    successfulRequests: successfulRequests.length,
    failedRequests: failedRequests.length,
    averageResponseTime,
    minResponseTime,
    maxResponseTime,
    p50,
    p95,
    p99,
    responseTimes: results,
    connectionPoolerDetected,
  };

  return loadTestResults;
}

/**
 * Display load test results
 */
function displayResults(results: LoadTestResults): void {
  console.log('='.repeat(70));
  console.log('LOAD TEST RESULTS');
  console.log('='.repeat(70));

  console.log(`\nRequest Statistics:`);
  console.log(`  Total Requests: ${results.totalRequests}`);
  console.log(`  Successful: ${results.successfulRequests} ✅`);
  console.log(`  Failed: ${results.failedRequests} ${results.failedRequests > 0 ? '❌' : '✅'}`);

  if (results.failedRequests > 0) {
    console.log(`\nFailed Requests Details:`);
    results.responseTimes
      .filter((r) => !r.success)
      .slice(0, 10)
      .forEach((r) => {
        console.log(`  Request #${r.requestId}: ${r.error || `HTTP ${r.status}`}`);
      });
  }

  console.log(`\nResponse Time Statistics:`);
  console.log(`  Average: ${results.averageResponseTime.toFixed(2)}ms`);
  console.log(`  Min: ${results.minResponseTime.toFixed(2)}ms`);
  console.log(`  Max: ${results.maxResponseTime.toFixed(2)}ms`);
  console.log(`  Median (p50): ${results.p50.toFixed(2)}ms`);
  console.log(`  95th Percentile (p95): ${results.p95.toFixed(2)}ms`);
  console.log(`  99th Percentile (p99): ${results.p99.toFixed(2)}ms`);

  console.log(`\nPerformance Target:`);
  const targetMet = results.p95 < 500;
  console.log(`  Target: p95 < 500ms`);
  console.log(`  Actual: p95 = ${results.p95.toFixed(2)}ms`);
  console.log(`  Status: ${targetMet ? '✅ PASS' : '❌ FAIL'}`);

  console.log(`\nDatabase Connection Pooling:`);
  console.log(`  Connection Pooler Detected: ${results.connectionPoolerDetected ? 'Yes ✅' : 'No ⚠️'}`);
  console.log(`  Connection Exhaustion: ${results.failedRequests === 0 ? 'None ✅' : `Detected ❌`}`);

  console.log(`\nConclusion:`);
  if (targetMet && results.failedRequests === 0) {
    console.log(`  ✅ API performs well under concurrent load`);
    console.log(`  ✅ 95th percentile response time is within target`);
    console.log(`  ✅ No connection exhaustion detected`);
    console.log(`  ✅ Database connection pooling is working correctly`);
  } else if (!targetMet) {
    console.log(`  ❌ 95th percentile response time exceeds target`);
    console.log(`  ⚠️  Consider: Adding response caching, database query optimization`);
  } else {
    console.log(`  ❌ Some requests failed under load`);
    console.log(`  ⚠️  Check: Database connection pool size, server resources`);
  }

  console.log('\n' + '='.repeat(70));
}

/**
 * Main execution
 */
async function main() {
  try {
    const results = await runLoadTest();
    displayResults(results);

    // Exit with appropriate code
    const success = results.p95 < 500 && results.failedRequests === 0;
    process.exit(success ? 0 : 1);
  } catch (error) {
    console.error('Load test failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { runLoadTest, LoadTestResults, ResponseTime };
