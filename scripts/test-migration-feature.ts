/**
 * Feature #7 Regression Test: Database migrations run successfully
 *
 * This script verifies:
 * 1. All expected tables are created
 * 2. Foreign key constraints are in place
 * 3. Indexes are created
 * 4. Tables are accessible for querying
 * 5. Schema matches the specification
 */

import { client } from './lib/db/drizzle';
import dotenv from 'dotenv';

dotenv.config();

const expectedTables = [
  'users', 'programs', 'courses', 'lessons', 'cohorts',
  'enrollments', 'lesson_progress', 'candidate_profiles',
  'applications', 'consultations', 'orders', 'certificates',
  'saved_candidates', 'employer_inquiries', 'activity_logs'
];

const expectedEnums = [
  'user_role', 'program_type', 'enrollment_status',
  'application_status', 'consultation_type', 'consultation_status',
  'order_status', 'employment_type', 'availability_status',
  'visibility', 'cohort_status', 'inquiry_status'
];

async function testMigration() {
  console.log('='.repeat(80));
  console.log('Feature #7 Regression Test: Database migrations run successfully');
  console.log('='.repeat(80));
  console.log();

  let allTestsPassed = true;

  try {
    // TEST 1: Verify all tables created
    console.log('TEST 1: Verify all tables created');
    console.log('-'.repeat(80));

    const tables = await client`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    const tableNames = tables.map((t: any) => t.table_name);
    console.log(`Found ${tables.length} tables: ${tableNames.join(', ')}`);

    const missingTables = expectedTables.filter(
      t => !tableNames.includes(t)
    );

    if (missingTables.length > 0) {
      console.error(`❌ FAIL: Missing tables: ${missingTables.join(', ')}`);
      allTestsPassed = false;
    } else {
      console.log('✅ PASS: All expected tables are present');
    }
    console.log();

    // TEST 2: Check foreign key constraints
    console.log('TEST 2: Check foreign key constraints');
    console.log('-'.repeat(80));

    const foreignKeys = await client`
      SELECT
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
      ORDER BY tc.table_name, kcu.column_name
    `;

    console.log(`Found ${foreignKeys.length} foreign key constraints:`);
    foreignKeys.forEach((fk: any) => {
      console.log(`  - ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
    });

    if (foreignKeys.length < 15) {
      console.error(`❌ FAIL: Expected at least 15 foreign key constraints, found ${foreignKeys.length}`);
      allTestsPassed = false;
    } else {
      console.log('✅ PASS: Foreign key constraints are in place');
    }
    console.log();

    // TEST 3: Verify indexes are created
    console.log('TEST 3: Verify indexes are created');
    console.log('-'.repeat(80));

    const indexes = await client`
      SELECT
        tablename,
        indexname,
        indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname
    `;

    console.log(`Found ${indexes.length} indexes`);

    if (indexes.length < 40) {
      console.error(`❌ FAIL: Expected at least 40 indexes, found ${indexes.length}`);
      allTestsPassed = false;
    } else {
      console.log('✅ PASS: Indexes are created');
    }
    console.log();

    // TEST 4: Check enums are created
    console.log('TEST 4: Check enums are created');
    console.log('-'.repeat(80));

    const enums = await client`
      SELECT typname
      FROM pg_type
      WHERE typtype = 'e'
      ORDER BY typname
    `;

    const enumNames = enums.map((e: any) => e.typname);
    console.log(`Found ${enums.length} enums: ${enumNames.join(', ')}`);

    const missingEnums = expectedEnums.filter(
      e => !enumNames.includes(e)
    );

    if (missingEnums.length > 0) {
      console.error(`❌ FAIL: Missing enums: ${missingEnums.join(', ')}`);
      allTestsPassed = false;
    } else {
      console.log('✅ PASS: All expected enums are present');
    }
    console.log();

    // TEST 5: Verify tables are accessible for querying
    console.log('TEST 5: Verify tables are accessible for querying');
    console.log('-'.repeat(80));

    const testQueries = [
      { table: 'users', query: client`SELECT COUNT(*) FROM users` },
      { table: 'programs', query: client`SELECT COUNT(*) FROM programs` },
      { table: 'courses', query: client`SELECT COUNT(*) FROM courses` },
      { table: 'lessons', query: client`SELECT COUNT(*) FROM lessons` },
      { table: 'enrollments', query: client`SELECT COUNT(*) FROM enrollments` },
    ];

    for (const { table, query } of testQueries) {
      try {
        const result = await query;
        console.log(`✅ ${table} table accessible, count: ${result[0].count}`);
      } catch (error) {
        console.error(`❌ FAIL: Cannot query ${table} table: ${error}`);
        allTestsPassed = false;
      }
    }
    console.log();

    // TEST 6: Verify schema structure (sample checks)
    console.log('TEST 6: Verify schema structure');
    console.log('-'.repeat(80));

    const columns = await client`
      SELECT
        table_name,
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name IN ('users', 'programs', 'courses')
      ORDER BY table_name, ordinal_position
    `;

    // Check users table has required columns
    const userColumns = columns.filter((c: any) => c.table_name === 'users');
    const requiredUserColumns = ['id', 'name', 'email', 'password_hash', 'role', 'created_at'];
    const userColumnNames = userColumns.map((c: any) => c.column_name);

    const missingUserColumns = requiredUserColumns.filter(
      col => !userColumnNames.includes(col)
    );

    if (missingUserColumns.length > 0) {
      console.error(`❌ FAIL: users table missing columns: ${missingUserColumns.join(', ')}`);
      allTestsPassed = false;
    } else {
      console.log('✅ PASS: users table has required columns');
      console.log(`   Columns: ${userColumnNames.join(', ')}`);
    }

    // Check programs table has required columns
    const programColumns = columns.filter((c: any) => c.table_name === 'programs');
    const requiredProgramColumns = ['id', 'title', 'description', 'type', 'self_paced_price', 'instructor_led_price', 'is_published'];
    const programColumnNames = programColumns.map((c: any) => c.column_name);

    const missingProgramColumns = requiredProgramColumns.filter(
      col => !programColumnNames.includes(col)
    );

    if (missingProgramColumns.length > 0) {
      console.error(`❌ FAIL: programs table missing columns: ${missingProgramColumns.join(', ')}`);
      allTestsPassed = false;
    } else {
      console.log('✅ PASS: programs table has required columns');
      console.log(`   Columns: ${programColumnNames.join(', ')}`);
    }
    console.log();

    // Final result
    console.log('='.repeat(80));
    if (allTestsPassed) {
      console.log('✅ ALL TESTS PASSED: Feature #7 - Database migrations run successfully');
      console.log('='.repeat(80));
      process.exit(0);
    } else {
      console.log('❌ SOME TESTS FAILED: Feature #7 - Database migrations regression detected');
      console.log('='.repeat(80));
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ ERROR: Migration test failed with exception:', error);
    process.exit(1);
  }
}

testMigration();
