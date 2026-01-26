/**
 * Feature #261: Database Query Optimization - Index Verification
 *
 * This script checks:
 * 1. All indexes exist in the database
 * 2. Critical queries use indexes (no full table scans)
 * 3. Query performance with EXPLAIN ANALYZE
 */

import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';
import * as schema from './lib/db/schema';

interface IndexCheck {
  tableName: string;
  indexName: string;
  exists: boolean;
  columns?: string[];
}

interface QueryPlan {
  queryName: string;
  query: string;
  plan: any;
  usesIndex: boolean;
  fullTableScan: boolean;
  executionTime?: string;
}

async function checkIndexes(): Promise<IndexCheck[]> {
  console.log('🔍 Checking database indexes...\n');

  const expectedIndexes: IndexCheck[] = [
    // Users table
    { tableName: 'users', indexName: 'users_email_idx', exists: false, columns: ['email'] },
    { tableName: 'users', indexName: 'users_pkey', exists: false, columns: ['id'] },

    // Programs table
    { tableName: 'programs', indexName: 'programs_title_idx', exists: false, columns: ['title'] },
    { tableName: 'programs', indexName: 'programs_type_idx', exists: false, columns: ['type'] },
    { tableName: 'programs', indexName: 'programs_published_idx', exists: false, columns: ['is_published'] },
    { tableName: 'programs', indexName: 'programs_pkey', exists: false, columns: ['id'] },

    // Candidate profiles table
    { tableName: 'candidate_profiles', indexName: 'candidate_profiles_location_idx', exists: false, columns: ['location'] },
    { tableName: 'candidate_profiles', indexName: 'candidate_profiles_employment_type_idx', exists: false, columns: ['employment_type'] },
    { tableName: 'candidate_profiles', indexName: 'candidate_profiles_availability_idx', exists: false, columns: ['availability_status'] },
    { tableName: 'candidate_profiles', indexName: 'candidate_profiles_user_id_unique', exists: false, columns: ['user_id'] },
    { tableName: 'candidate_profiles', indexName: 'candidate_profiles_pkey', exists: false, columns: ['id'] },

    // Enrollments table
    { tableName: 'enrollments', indexName: 'enrollments_user_id_idx', exists: false, columns: ['user_id'] },
    { tableName: 'enrollments', indexName: 'enrollments_program_id_idx', exists: false, columns: ['program_id'] },

    // Courses table
    { tableName: 'courses', indexName: 'courses_program_id_idx', exists: false, columns: ['program_id'] },

    // Lessons table
    { tableName: 'lessons', indexName: 'lessons_course_id_idx', exists: false, columns: ['course_id'] },

    // Cohorts table
    { tableName: 'cohorts', indexName: 'cohorts_program_id_idx', exists: false, columns: ['program_id'] },
    { tableName: 'cohorts', indexName: 'cohorts_status_idx', exists: false, columns: ['status'] },

    // Orders table
    { tableName: 'orders', indexName: 'orders_user_id_idx', exists: false, columns: ['user_id'] },
    { tableName: 'orders', indexName: 'orders_program_id_idx', exists: false, columns: ['program_id'] },

    // Consultations table
    { tableName: 'consultations', indexName: 'consultations_user_id_idx', exists: false, columns: ['user_id'] },
    { tableName: 'consultations', indexName: 'consultations_status_idx', exists: false, columns: ['status'] },

    // Certificates table
    { tableName: 'certificates', indexName: 'certificates_user_id_idx', exists: false, columns: ['user_id'] },

    // Applications table
    { tableName: 'applications', indexName: 'applications_user_id_idx', exists: false, columns: ['user_id'] },
    { tableName: 'applications', indexName: 'applications_cohort_id_idx', exists: false, columns: ['cohort_id'] },
    { tableName: 'applications', indexName: 'applications_status_idx', exists: false, columns: ['status'] },

    // Lesson progress table
    { tableName: 'lesson_progress', indexName: 'lesson_progress_user_id_idx', exists: false, columns: ['user_id'] },
    { tableName: 'lesson_progress', indexName: 'lesson_progress_lesson_id_idx', exists: false, columns: ['lesson_id'] },
  ];

  // Check if each index exists
  for (const indexCheck of expectedIndexes) {
    try {
      const result = await db.execute(
        sql`SELECT indexname FROM pg_indexes WHERE indexname = ${indexCheck.indexName}`
      );

      indexCheck.exists = result.length > 0;

      if (indexCheck.exists) {
        console.log(`✅ ${indexCheck.indexName}`);
      } else {
        console.log(`❌ ${indexCheck.indexName} - MISSING`);
      }
    } catch (error) {
      console.error(`❌ Error checking ${indexCheck.indexName}:`, error);
      indexCheck.exists = false;
    }
  }

  return expectedIndexes;
}

async function explainQuery(queryName: string, query: string): Promise<QueryPlan> {
  try {
    const result = await db.execute(sql.raw(`EXPLAIN ANALYZE ${query}`));

    const planText = result.map((r: any) => Object.values(r)[0]).join('\n');
    const fullTableScan = planText.includes('Seq Scan');
    const usesIndex = planText.includes('Index Scan') || planText.includes('Index Only Scan');

    // Extract execution time
    const timeMatch = planText.match(/Execution Time: ([\d.]+) ms/);
    const executionTime = timeMatch ? timeMatch[1] : undefined;

    return {
      queryName,
      query,
      plan: planText,
      usesIndex,
      fullTableScan,
      executionTime,
    };
  } catch (error) {
    console.error(`❌ Error explaining query "${queryName}":`, error);
    return {
      queryName,
      query,
      plan: '',
      usesIndex: false,
      fullTableScan: true,
    };
  }
}

async function checkQueryPerformance(): Promise<QueryPlan[]> {
  console.log('\n🔍 Checking query performance with EXPLAIN ANALYZE...\n');

  const queries: QueryPlan[] = [];

  // 1. Candidates search query (most critical)
  console.log('📊 Testing: Candidates search query');
  queries.push(
    await explainQuery(
      'Candidates search with pagination',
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
  console.log('📊 Testing: User lookup by email');
  queries.push(
    await explainQuery(
      'User lookup by email',
      `
      SELECT * FROM users WHERE email = 'test@example.com' LIMIT 1
      `
    )
  );

  // 3. Programs list with filters
  console.log('📊 Testing: Programs list');
  queries.push(
    await explainQuery(
      'Programs list published',
      `
      SELECT * FROM programs WHERE is_published = true ORDER BY created_at DESC
      `
    )
  );

  // 4. User enrollments
  console.log('📊 Testing: User enrollments');
  queries.push(
    await explainQuery(
      'User enrollments',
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
  console.log('📊 Testing: Candidates by location');
  queries.push(
    await explainQuery(
      'Candidates by location',
      `
      SELECT u.id, u.name, u.avatar_url, cp.location
      FROM users u
      INNER JOIN candidate_profiles cp ON u.id = cp.user_id
      WHERE cp.location = 'New York' AND cp.visibility = 'public'
      LIMIT 9
      `
    )
  );

  // 6. Candidates by skills (GIN index check)
  console.log('📊 Testing: Candidates by skills');
  queries.push(
    await explainQuery(
      'Candidates by skills',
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
  console.log('📊 Testing: Orders by user');
  queries.push(
    await explainQuery(
      'Orders by user',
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
  console.log('📊 Testing: Consultations by status');
  queries.push(
    await explainQuery(
      'Consultations by status',
      `
      SELECT c.*, u.name, u.email
      FROM consultations c
      INNER JOIN users u ON c.user_id = u.id
      WHERE c.status = 'pending'
      ORDER BY c.created_at DESC
      `
    )
  );

  return queries;
}

async function checkGinIndexes() {
  console.log('\n🔍 Checking for GIN indexes on JSONB columns...\n');

  const jsonbColumns = [
    { table: 'candidate_profiles', column: 'skills' },
    { table: 'candidate_profiles', column: 'experience' },
    { table: 'candidate_profiles', column: 'education' },
    { table: 'programs', column: 'whats_included' },
    { table: 'lessons', column: 'resources' },
    { table: 'activity_logs', column: 'metadata' },
  ];

  for (const col of jsonbColumns) {
    try {
      const result = await db.execute(
        sql`
          SELECT indexname
          FROM pg_indexes
          WHERE tablename = ${col.table}
          AND indexdef LIKE '%' || ${col.column} || '%'
        `
      );

      if (result.length > 0) {
        console.log(`✅ ${col.table}.${col.column} has index: ${result[0].indexname}`);
      } else {
        console.log(`⚠️  ${col.table}.${col.column} - No GIN index (consider adding for @> queries)`);
      }
    } catch (error) {
      console.error(`❌ Error checking ${col.table}.${col.column}:`, error);
    }
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('Feature #261: Database Query Optimization');
  console.log('Checking indexes and query performance');
  console.log('='.repeat(70) + '\n');

  try {
    // 1. Check all expected indexes
    const indexChecks = await checkIndexes();

    // 2. Check query performance
    const queryPlans = await checkQueryPerformance();

    // 3. Check GIN indexes for JSONB
    await checkGinIndexes();

    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('📊 SUMMARY');
    console.log('='.repeat(70) + '\n');

    const totalIndexes = indexChecks.length;
    const existingIndexes = indexChecks.filter((i) => i.exists).length;
    const missingIndexes = totalIndexes - existingIndexes;

    console.log(`Indexes: ${existingIndexes}/${totalIndexes} present`);
    console.log(`Missing: ${missingIndexes} indexes`);

    if (missingIndexes > 0) {
      console.log('\n❌ Missing indexes:');
      indexChecks
        .filter((i) => !i.exists)
        .forEach((i) => {
          console.log(`   - ${i.indexName} on ${i.tableName}`);
        });
    }

    console.log('\nQuery Performance:');
    let fullTableScans = 0;
    queryPlans.forEach((plan) => {
      const status = plan.fullTableScan ? '❌' : plan.usesIndex ? '✅' : '⚠️';
      const time = plan.executionTime ? ` (${plan.executionTime}ms)` : '';
      console.log(`   ${status} ${plan.queryName}${time}`);

      if (plan.fullTableScan) {
        fullTableScans++;
        console.log(`      ⚠️  Full table scan detected!`);
      }
    });

    if (fullTableScans === 0) {
      console.log('\n✅ No full table scans detected - all queries use indexes!');
    } else {
      console.log(`\n❌ ${fullTableScans} queries performing full table scans`);
    }

    console.log('\n' + '='.repeat(70));

    if (missingIndexes === 0 && fullTableScans === 0) {
      console.log('✅ All checks passed! Database is properly optimized.');
      process.exit(0);
    } else {
      console.log('⚠️  Some optimizations needed.');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Error during index check:', error);
    process.exit(1);
  }
}

main();
