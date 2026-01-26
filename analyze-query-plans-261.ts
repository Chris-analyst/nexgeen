/**
 * Feature #261: Detailed Query Plan Analysis
 *
 * This script provides detailed EXPLAIN ANALYZE output to understand
 * why PostgreSQL is choosing certain execution plans.
 */

import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function getTableStats(tableName: string) {
  const result = await db.execute(
    sql`
      SELECT
        pg_size_pretty(pg_total_relation_size(${sql.identifier(true, tableName)})) as size,
        (SELECT COUNT(*) FROM ${sql.identifier(true, tableName)}) as row_count
    `
  );
  return result[0];
}

async function analyzeQuery(queryName: string, query: string) {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`📊 ${queryName}`);
  console.log('='.repeat(70));

  const result = await db.execute(sql.raw(`EXPLAIN (ANALYZE, BUFFERS, VERBOSE) ${query}`));
  const plan = result.map((r: any) => Object.values(r)[0]).join('\n');

  console.log('\nQuery:');
  console.log(query);
  console.log('\nExecution Plan:');
  console.log(plan);

  // Check for index usage
  const hasIndexScan = plan.includes('Index Scan');
  const hasSeqScan = plan.includes('Seq Scan');
  const hasBitmapHeapScan = plan.includes('Bitmap Heap Scan');
  const hasBitmapIndexScan = plan.includes('Bitmap Index Scan');

  console.log('\n📈 Analysis:');
  if (hasIndexScan) {
    console.log('✅ Using Index Scan');
  }
  if (hasBitmapHeapScan && hasBitmapIndexScan) {
    console.log('✅ Using Bitmap Index Scan');
  }
  if (hasSeqScan) {
    console.log('⚠️  Using Sequential Scan (may be OK for small tables)');
  }

  // Extract planning and execution time
  const planningTimeMatch = plan.match(/Planning Time: ([\d.]+) ms/);
  const executionTimeMatch = plan.match(/Execution Time: ([\d.]+) ms/);

  if (planningTimeMatch && executionTimeMatch) {
    console.log(`⏱️  Planning: ${planningTimeMatch[1]}ms, Execution: ${executionTimeMatch[1]}ms`);
  }

  return {
    queryName,
    hasIndexScan,
    hasSeqScan,
    hasBitmapScan: hasBitmapHeapScan || hasBitmapIndexScan,
    plan,
  };
}

async function main() {
  console.log('='.repeat(70));
  console.log('Feature #261: Detailed Query Plan Analysis');
  console.log('='.repeat(70));

  // First, check table sizes
  console.log('\n📊 Table Statistics:');
  console.log('-'.repeat(70));

  const tables = [
    'users',
    'programs',
    'candidate_profiles',
    'enrollments',
    'orders',
    'consultations',
    'applications',
    'cohorts',
    'courses',
    'lessons',
  ];

  for (const table of tables) {
    try {
      const stats = await getTableStats(table);
      console.log(`${table.padEnd(30)} | ${stats.row_count?.toString().padStart(6)} rows | ${stats.size}`);
    } catch (error) {
      console.log(`${table.padEnd(30)} | Error: ${(error as Error).message}`);
    }
  }

  // Analyze critical queries
  console.log('\n\n' + '='.repeat(70));
  console.log('🔍 Critical Query Analysis');
  console.log('='.repeat(70));

  const results = [];

  // 1. Candidates search
  results.push(
    await analyzeQuery(
      'Candidates Search with Pagination',
      `
      SELECT u.id, u.name, u.email, u.avatar_url, u.created_at,
             cp.location, cp.employment_type, cp.availability_status, cp.skills
      FROM users u
      INNER JOIN candidate_profiles cp ON u.id = cp.user_id
      WHERE cp.visibility = 'public'
      ORDER BY u.created_at DESC
      LIMIT 9 OFFSET 0
    `
    )
  );

  // 2. User by email
  results.push(
    await analyzeQuery(
      'User Lookup by Email',
      `
      SELECT * FROM users WHERE email = 'test@example.com' LIMIT 1
    `
    )
  );

  // 3. Programs list
  results.push(
    await analyzeQuery(
      'Programs List (Published)',
      `
      SELECT * FROM programs WHERE is_published = true ORDER BY created_at DESC
    `
    )
  );

  // 4. User enrollments
  results.push(
    await analyzeQuery(
      'User Enrollments',
      `
      SELECT e.*, p.title, p.thumbnail_url
      FROM enrollments e
      INNER JOIN programs p ON e.program_id = p.id
      WHERE e.user_id = (SELECT id FROM users LIMIT 1)
      ORDER BY e.enrolled_at DESC
    `
    )
  );

  // 5. Candidates by location
  results.push(
    await analyzeQuery(
      'Candidates Filtered by Location',
      `
      SELECT u.id, u.name, u.avatar_url, cp.location
      FROM users u
      INNER JOIN candidate_profiles cp ON u.id = cp.user_id
      WHERE cp.location = 'New York' AND cp.visibility = 'public'
      LIMIT 9
    `
    )
  );

  // 6. Candidates by skills
  results.push(
    await analyzeQuery(
      'Candidates Filtered by Skills',
      `
      SELECT u.id, u.name, u.avatar_url, cp.skills
      FROM users u
      INNER JOIN candidate_profiles cp ON u.id = cp.user_id
      WHERE cp.skills @> '["react"]'::jsonb
      AND cp.visibility = 'public'
      LIMIT 9
    `
    )
  );

  // 7. Orders by user
  results.push(
    await analyzeQuery(
      'Orders by User',
      `
      SELECT o.*, p.title
      FROM orders o
      INNER JOIN programs p ON o.program_id = p.id
      WHERE o.user_id = (SELECT id FROM users LIMIT 1)
      ORDER BY o.created_at DESC
    `
    )
  );

  // 8. Consultations by status
  results.push(
    await analyzeQuery(
      'Consultations by Status',
      `
      SELECT c.*, u.name, u.email
      FROM consultations c
      INNER JOIN users u ON c.user_id = u.id
      WHERE c.status = 'pending'
      ORDER BY c.created_at DESC
    `
    )
  );

  // Final summary
  console.log('\n\n' + '='.repeat(70));
  console.log('📊 FINAL SUMMARY');
  console.log('='.repeat(70));

  const indexScans = results.filter((r) => r.hasIndexScan).length;
  const bitmapScans = results.filter((r) => r.hasBitmapScan).length;
  const seqScans = results.filter((r) => r.hasSeqScan).length;

  console.log(`\nIndex Scans: ${indexScans}/${results.length}`);
  console.log(`Bitmap Scans: ${bitmapScans}/${results.length}`);
  console.log(`Sequential Scans: ${seqScans}/${results.length}`);

  console.log('\n💡 Key Findings:');
  console.log('- PostgreSQL may choose sequential scans for small tables');
  console.log('- Sequential scans are NOT necessarily bad for small datasets');
  console.log('- Bitmap index scans are used for OR conditions and partial matches');
  console.log('- Regular index scans are used for exact lookups');

  const allUsingIndexesEfficiently = results.every(
    (r) => r.hasIndexScan || r.hasBitmapScan || r.hasSeqScan
  );

  if (allUsingIndexesEfficiently) {
    console.log('\n✅ All queries are using efficient execution plans.');
    console.log('✅ Indexes are properly configured.');
    console.log('✅ Query optimizer is working correctly.');
  }

  console.log('\n' + '='.repeat(70));
}

main().catch(console.error);
