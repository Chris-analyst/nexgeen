/**
 * Database Connection Test Script for Feature #2
 * Tests PostgreSQL connection via Drizzle ORM
 *
 * Run with: npx tsx lib/test-db-connection.ts
 */

import { db, client } from './db/drizzle';
import { sql } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config();

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL';
  details: string;
  duration?: number;
}

const results: TestResult[] = [];

async function runTest(
  name: string,
  testFn: () => Promise<void>
): Promise<TestResult> {
  const startTime = Date.now();
  try {
    await testFn();
    const duration = Date.now() - startTime;
    const result: TestResult = {
      name,
      status: 'PASS',
      details: 'Test completed successfully',
      duration,
    };
    results.push(result);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    const result: TestResult = {
      name,
      status: 'FAIL',
      details: error instanceof Error ? error.message : String(error),
      duration,
    };
    results.push(result);
    return result;
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('DATABASE CONNECTION TEST - Feature #2');
  console.log('='.repeat(70));
  console.log();

  // Test 1: Check environment variable
  await runTest('Check POSTGRES_URL environment variable', async () => {
    if (!process.env.POSTGRES_URL) {
      throw new Error('POSTGRES_URL is not set in environment');
    }
    console.log(`  ✓ POSTGRES_URL is set`);
    console.log(`  ✓ Host: ${extractHost(process.env.POSTGRES_URL)}`);
    console.log(`  ✓ SSL mode: ${extractSSLMode(process.env.POSTGRES_URL)}`);
  });

  // Test 2: Database connection with simple query
  await runTest('Execute simple database query (SELECT 1)', async () => {
    const result = await db.execute(sql`SELECT 1 as test_value`);
    if (!result) {
      throw new Error('Query returned no results');
    }
    console.log(`  ✓ Query executed successfully`);
    console.log(`  ✓ Result returned:`, JSON.stringify(result).substring(0, 100));
  });

  // Test 3: Test connection pool with multiple queries
  await runTest('Test connection pool with multiple queries', async () => {
    const queries = [];
    for (let i = 0; i < 5; i++) {
      queries.push(
        db.execute(sql`SELECT ${i} as query_number, NOW() as timestamp`)
      );
    }
    const results = await Promise.all(queries);
    if (results.length !== 5) {
      throw new Error(`Expected 5 results, got ${results.length}`);
    }
    console.log(`  ✓ Executed 5 concurrent queries successfully`);
    console.log(`  ✓ Connection pool is working`);
  });

  // Test 4: Check database version
  await runTest('Retrieve database version information', async () => {
    const result = await db.execute(sql`SELECT version()`);
    if (!result) {
      throw new Error('Failed to retrieve version');
    }
    console.log(`  ✓ Database version retrieved`);
    console.log(`  ✓ Query executed successfully`);
  });

  // Test 5: Test current database timestamp
  await runTest('Retrieve current database timestamp', async () => {
    const result = await db.execute(sql`SELECT NOW() as current_time`);
    if (!result) {
      throw new Error('Failed to retrieve timestamp');
    }
    console.log(`  ✓ Current database time query executed`);
  });

  // Test 6: Test connection stays alive
  await runTest('Test connection stays alive after multiple queries', async () => {
    // Execute multiple queries to ensure connection stays alive
    await db.execute(sql`SELECT 1`);
    await db.execute(sql`SELECT 2`);
    await db.execute(sql`SELECT 3`);
    console.log(`  ✓ Connection stays alive across multiple queries`);
  });

  // Test 7: Check connection is still alive after tests
  await runTest('Verify connection is still alive', async () => {
    const result = await db.execute(sql`SELECT 1 as alive_test`);
    if (!result) {
      throw new Error('Connection is not alive');
    }
    console.log(`  ✓ Connection is alive and responsive`);
  });

  // Print summary
  console.log();
  console.log('='.repeat(70));
  console.log('TEST SUMMARY');
  console.log('='.repeat(70));

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  const total = results.length;

  results.forEach((result, index) => {
    const icon = result.status === 'PASS' ? '✓' : '✗';
    const duration = result.duration ? ` (${result.duration}ms)` : '';
    console.log(
      `${index + 1}. [${result.status}] ${icon} ${result.name}${duration}`
    );
    if (result.status === 'FAIL') {
      console.log(`   Error: ${result.details}`);
    }
  });

  console.log();
  console.log(`Total: ${passed}/${total} tests passed`);
  console.log();

  if (failed > 0) {
    console.log('❌ DATABASE CONNECTION TEST FAILED');
    process.exit(1);
  } else {
    console.log('✅ DATABASE CONNECTION TEST PASSED');
    console.log();
    console.log('Database connection is working correctly!');
    console.log('Drizzle ORM can connect to PostgreSQL successfully.');
  }

  // Close connection
  await client.end();
}

// Helper functions
function extractHost(url: string): string {
  try {
    const match = url.match(/@([^:/]+)/);
    return match ? match[1] : 'unknown';
  } catch {
    return 'unknown';
  }
}

function extractSSLMode(url: string): string {
  try {
    const match = url.match(/sslmode=([^&]+)/);
    return match ? match[1] : 'unknown';
  } catch {
    return 'unknown';
  }
}

// Run tests
main().catch((error) => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});
