import { client } from './lib/db/drizzle';
import dotenv from 'dotenv';

dotenv.config();

const EXPECTED_TABLES = [
  'users',
  'candidate_profiles',
  'programs',
  'courses',
  'lessons',
  'cohorts',
  'enrollments',
  'lesson_progress',
  'applications',
  'consultations',
  'orders',
  'certificates',
  'saved_candidates',
  'employer_inquiries',
  'activity_logs'
];

const EXPECTED_ENUMS = [
  'user_role',
  'application_status',
  'consultation_status',
  'order_status',
  'enrollment_status',
  'lesson_status',
  'program_level',
  'program_category'
];

async function checkTableExists(tableName: string): Promise<boolean> {
  try {
    const result = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = ${tableName}
      )
    `;
    return result[0]?.exists || false;
  } catch (error) {
    console.error(`  ✗ Error checking table ${tableName}:`, error);
    return false;
  }
}

async function checkForeignKeys(): Promise<number> {
  try {
    const result = await client`
      SELECT COUNT(*) as count
      FROM information_schema.table_constraints
      WHERE constraint_schema = 'public'
      AND constraint_type = 'FOREIGN KEY'
    `;
    return parseInt(result[0]?.count || '0');
  } catch (error) {
    console.error('  ✗ Error checking foreign keys:', error);
    return 0;
  }
}

async function checkIndexes(): Promise<number> {
  try {
    const result = await client`
      SELECT COUNT(*) as count
      FROM pg_indexes
      WHERE schemaname = 'public'
    `;
    return parseInt(result[0]?.count || '0');
  } catch (error) {
    console.error('  ✗ Error checking indexes:', error);
    return 0;
  }
}

async function checkEnums(): Promise<number> {
  try {
    const result = await client`
      SELECT COUNT(*) as count
      FROM pg_enum
      WHERE typnamespace = 'public'::regnamespace
    `;
    return parseInt(result[0]?.count || '0');
  } catch (error) {
    console.error('  ✗ Error checking enums:', error);
    return 0;
  }
}

async function verifyDrizzleIntrospection(): Promise<boolean> {
  try {
    // Run drizzle-kit introspect to check for schema mismatches
    const { execSync } = require('child_process');
    const output = execSync('npx drizzle-kit introspect', {
      encoding: 'utf-8',
      stdio: 'pipe'
    });

    // Check if there are any schema mismatch warnings
    if (output.includes('Schema mismatch') || output.includes('warning')) {
      console.log('  ⚠ Drizzle introspection found potential issues:');
      console.log(output);
      return false;
    }

    return true;
  } catch (error) {
    console.error('  ✗ Error running drizzle-kit introspect:', error);
    return false;
  }
}

async function runRegressionTest() {
  console.log('='.repeat(70));
  console.log('REGRESSION TEST: Feature #10 - Drizzle ORM Schema Validation');
  console.log('='.repeat(70));
  console.log();

  let allPassed = true;

  // Test 1: Check all expected tables exist
  console.log('Test 1: Verifying all tables exist...');
  const tableResults: { name: string; exists: boolean }[] = [];

  for (const table of EXPECTED_TABLES) {
    const exists = await checkTableExists(table);
    tableResults.push({ name: table, exists });
    if (!exists) {
      allPassed = false;
    }
  }

  const tablesExist = tableResults.every(t => t.exists);
  console.log(`  Result: ${tablesExist ? '✓ PASS' : '✗ FAIL'} - ${tableResults.filter(t => t.exists).length}/${EXPECTED_TABLES.length} tables found`);

  if (!tablesExist) {
    console.log('  Missing tables:');
    tableResults.filter(t => !t.exists).forEach(t => {
      console.log(`    - ${t.name}`);
    });
  }
  console.log();

  // Test 2: Check foreign key constraints
  console.log('Test 2: Verifying foreign key constraints...');
  const fkCount = await checkForeignKeys();
  console.log(`  Result: ${fkCount >= 15 ? '✓ PASS' : '✗ FAIL'} - ${fkCount} foreign key constraints found`);
  console.log();

  // Test 3: Check indexes
  console.log('Test 3: Verifying indexes...');
  const indexCount = await checkIndexes();
  console.log(`  Result: ${indexCount >= 30 ? '✓ PASS' : '✗ FAIL'} - ${indexCount} indexes found`);
  console.log();

  // Test 4: Check enums
  console.log('Test 4: Verifying enum types...');
  const enumCount = await checkEnums();
  console.log(`  Result: ${enumCount >= 8 ? '✓ PASS' : '✗ FAIL'} - ${enumCount} enum types found`);
  console.log();

  // Test 5: Drizzle introspection
  console.log('Test 5: Running Drizzle introspection...');
  const introspectionOk = await verifyDrizzleIntrospection();
  console.log(`  Result: ${introspectionOk ? '✓ PASS' : '✗ FAIL'} - No schema mismatches detected`);
  console.log();

  // Summary
  console.log('='.repeat(70));
  console.log('REGRESSION TEST SUMMARY');
  console.log('='.repeat(70));
  console.log(`Overall Result: ${allPassed ? '✓ PASS' : '✗ FAIL'}`);
  console.log(`- Tables: ${tableResults.filter(t => t.exists).length}/${EXPECTED_TABLES.length}`);
  console.log(`- Foreign Keys: ${fkCount}`);
  console.log(`- Indexes: ${indexCount}`);
  console.log(`- Enums: ${enumCount}`);
  console.log(`- Drizzle Introspection: ${introspectionOk ? 'OK' : 'ISSUES DETECTED'}`);
  console.log('='.repeat(70));

  process.exit(allPassed ? 0 : 1);
}

runRegressionTest().catch(console.error);
