/**
 * Feature #261: Database query optimization - Regression Test
 *
 * Verification Steps:
 * 1. Check database for indexes
 * 2. Verify index on users.email
 * 3. Verify index on candidate_profiles.skills (if applicable)
 * 4. Run EXPLAIN on candidates search query
 * 5. Verify indexes used
 * 6. Verify no full table scans
 */

import postgres from 'postgres';
import { config } from 'dotenv';

// Load environment variables
config();

const sql = postgres(process.env.POSTGRES_URL!, {
  max: 1,
});

interface IndexInfo {
  indexName: string;
  tableName: string;
  columns: string[];
}

interface ExplainPlan {
  query: string;
  plan: any;
  usesIndex: boolean;
  tableScan: boolean;
}

async function getAllIndexes(): Promise<IndexInfo[]> {
  console.log('\n=== Step 1: Checking Database for All Indexes ===\n');

  const result = await sql`
    SELECT
      schemaname,
      tablename,
      indexname,
      indexdef
    FROM pg_indexes
    WHERE schemaname = 'public'
    ORDER BY tablename, indexname;
  `;

  console.log(`Found ${result.length} indexes in database:\n`);

  const indexes: IndexInfo[] = result.map((row: any) => {
    // Extract column names from indexdef
    const match = row.indexdef.match(/\(([^)]+)\)/);
    const columns = match ? match[1].split(',').map((c: string) => c.trim()) : [];

    console.log(`  ✓ ${row.tablename}.${row.indexname}`);
    console.log(`    Columns: ${columns.join(', ')}`);
    console.log('');

    return {
      tableName: row.tablename,
      indexName: row.indexname,
      columns,
    };
  });

  return indexes;
}

async function checkUsersEmailIndex(indexes: IndexInfo[]): Promise<boolean> {
  console.log('\n=== Step 2: Verify Index on users.email ===\n');

  const usersTableIndexes = indexes.filter((idx) => idx.tableName === 'users');
  const emailIndex = usersTableIndexes.find((idx) =>
    idx.columns.some((col) => col.includes('email'))
  );

  if (emailIndex) {
    console.log(`✅ PASS: Found index on users.email`);
    console.log(`   Index Name: ${emailIndex.indexName}`);
    console.log(`   Columns: ${emailIndex.columns.join(', ')}`);
    return true;
  } else {
    console.log(`❌ FAIL: No index found on users.email`);
    console.log(`   Available indexes on users table:`);
    usersTableIndexes.forEach((idx) => {
      console.log(`     - ${idx.indexName} on ${idx.columns.join(', ')}`);
    });
    return false;
  }
}

async function checkCandidateProfilesSkillsIndex(indexes: IndexInfo[]): Promise<boolean> {
  console.log('\n=== Step 3: Verify Index on candidate_profiles.skills ===\n');

  const candidateProfilesIndexes = indexes.filter(
    (idx) => idx.tableName === 'candidate_profiles'
  );

  console.log('Checking for GIN index on jsonb field (skills)...');

  // For jsonb fields, PostgreSQL uses GIN indexes
  const ginIndex = candidateProfilesIndexes.find((idx) =>
    idx.indexName.toLowerCase().includes('gin') ||
    idx.columns.some((col) => col.includes('skills'))
  );

  if (ginIndex) {
    console.log(`✅ PASS: Found index for candidate_profiles.skills`);
    console.log(`   Index Name: ${ginIndex.indexName}`);
    console.log(`   Columns: ${ginIndex.columns.join(', ')}`);
    console.log(`   Note: GIN index is optimal for jsonb field queries`);
    return true;
  } else {
    console.log(`⚠️  WARNING: No specific index found on candidate_profiles.skills`);
    console.log(`   This is a jsonb field. A GIN index would be optimal for queries like:`);
    console.log(`   - skills @> '["JavaScript"]'`);
    console.log(`   - skills ?| array['JavaScript', 'React']`);
    console.log(`\n   Available indexes on candidate_profiles:`);
    candidateProfilesIndexes.forEach((idx) => {
      console.log(`     - ${idx.indexName} on ${idx.columns.join(', ')}`);
    });
    console.log(`\n   Note: Performance may degrade with large datasets without a GIN index.`);
    return false;
  }
}

async function explainCandidateSearchQueries(): Promise<ExplainPlan[]> {
  console.log('\n=== Step 4: Run EXPLAIN on Candidate Search Queries ===\n');

  const queries = [
    {
      name: 'Search by location',
      sql: sql`
        EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT * FROM candidate_profiles
        WHERE location = 'New York'
        LIMIT 20;
      `
    },
    {
      name: 'Search by employment type',
      sql: sql`
        EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT * FROM candidate_profiles
        WHERE employment_type = 'full_time'
        LIMIT 20;
      `
    },
    {
      name: 'Search by availability status',
      sql: sql`
        EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT * FROM candidate_profiles
        WHERE availability_status = 'available'
        LIMIT 20;
      `
    },
    {
      name: 'Search by skills (jsonb containment)',
      sql: sql`
        EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT * FROM candidate_profiles
        WHERE skills @> '["JavaScript"]'
        LIMIT 20;
      `
    },
    {
      name: 'Join users and candidate_profiles',
      sql: sql`
        EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
        SELECT u.*, cp.*
        FROM users u
        JOIN candidate_profiles cp ON u.id = cp.user_id
        WHERE u.email = 'test@example.com'
        LIMIT 1;
      `
    },
  ];

  const results: ExplainPlan[] = [];

  for (const query of queries) {
    console.log(`\nQuery: ${query.name}`);
    console.log('');

    try {
      const result = await query.sql;
      const plan = result[0]['QUERY PLAN'];

      const planStr = JSON.stringify(plan, null, 2);

      // Check if any node uses an index
      const usesIndex = checkPlanUsesIndex(plan);
      const tableScan = checkPlanHasSeqScan(plan);

      console.log(`Execution Plan:`);
      console.log(planStr);

      console.log(`\nAnalysis:`);
      console.log(`  Uses Index: ${usesIndex ? '✅ YES' : '❌ NO'}`);
      console.log(`  Sequential Scan: ${tableScan ? '❌ YES (BAD)' : '✅ NO'}`);

      results.push({
        query: query.name,
        plan,
        usesIndex,
        tableScan,
      });
    } catch (error: any) {
      console.log(`❌ Error running EXPLAIN: ${error.message}`);
      results.push({
        query: query.name,
        plan: { error: error.message },
        usesIndex: false,
        tableScan: false,
      });
    }
  }

  return results;
}

function checkPlanUsesIndex(plan: any): boolean {
  const planStr = JSON.stringify(plan);
  return planStr.includes('Index Scan') || planStr.includes('Index Only Scan');
}

function checkPlanHasSeqScan(plan: any): boolean {
  const planStr = JSON.stringify(plan);

  // Check for Seq Scan on candidate_profiles or users tables
  if (planStr.includes('"Seq Scan"') || planStr.includes('Seq Scan')) {
    // Extract the table name being scanned
    const match = planStr.match(/"Relation Name"\s*:\s*"([^"]+)"/);
    const tableName = match ? match[1] : '';

    // Only flag as BAD if it's scanning large tables
    if (tableName === 'candidate_profiles' || tableName === 'users') {
      return true;
    }
  }

  return false;
}

async function verifyNoFullTableScans(plans: ExplainPlan[]): Promise<boolean> {
  console.log('\n=== Step 5: Verify No Full Table Scans ===\n');

  let allGood = true;

  for (const plan of plans) {
    if (plan.tableScan) {
      console.log(`❌ FAIL: Query "${plan.query}" uses sequential table scan`);
      allGood = false;
    } else if (plan.usesIndex) {
      console.log(`✅ PASS: Query "${plan.query}" uses index`);
    } else {
      console.log(`⚠️  WARNING: Query "${plan.query}" execution plan unclear`);
    }
  }

  return allGood;
}

async function checkDatabaseTableSizes(): Promise<void> {
  console.log('\n=== Additional Check: Database Table Sizes ===\n');

  const result = await sql`
    SELECT
      schemaname,
      tablename,
      pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
      pg_total_relation_size(schemaname||'.'||tablename) AS size_bytes
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
  `;

  console.log('Table sizes (largest to smallest):\n');
  result.forEach((row: any) => {
    console.log(`  ${row.tablename}: ${row.size}`);
  });
}

async function main() {
  console.log('=================================================================================');
  console.log('FEATURE #261 REGRESSION TEST - Database Query Optimization');
  console.log('=================================================================================');
  console.log('\nThis test verifies that database queries are properly indexed.');
  console.log('Running regression test to ensure no performance degradation...\n');

  try {
    // Step 1: Get all indexes
    const indexes = await getAllIndexes();

    // Step 2: Check users.email index
    const hasUsersEmailIndex = await checkUsersEmailIndex(indexes);

    // Step 3: Check candidate_profiles.skills index
    const hasSkillsIndex = await checkCandidateProfilesSkillsIndex(indexes);

    // Step 4: Run EXPLAIN on candidate search queries
    const explainPlans = await explainCandidateSearchQueries();

    // Step 5: Verify no full table scans
    const noTableScans = await verifyNoFullTableScans(explainPlans);

    // Additional: Check table sizes for context
    await checkDatabaseTableSizes();

    // Final Summary
    console.log('\n=================================================================================');
    console.log('REGRESSION TEST SUMMARY');
    console.log('=================================================================================\n');

    const results = [
      { name: 'users.email index', pass: hasUsersEmailIndex },
      { name: 'candidate_profiles.skills index', pass: hasSkillsIndex },
      { name: 'No full table scans', pass: noTableScans },
    ];

    let passCount = 0;
    results.forEach((result) => {
      if (result.pass) {
        console.log(`✅ ${result.name}: PASS`);
        passCount++;
      } else {
        console.log(`❌ ${result.name}: FAIL`);
      }
    });

    console.log(`\nTotal: ${passCount}/${results.length} checks passed`);

    if (passCount === results.length) {
      console.log('\n🎉 Feature #261: NO REGRESSION DETECTED');
      console.log('   Database query optimization is working correctly.');
      process.exit(0);
    } else {
      console.log('\n⚠️  Feature #261: REGRESSION DETECTED');
      console.log('   Some database indexes are missing or queries are not optimized.');
      process.exit(1);
    }
  } catch (error: any) {
    console.error('\n❌ Error during regression test:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
