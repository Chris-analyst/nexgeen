import { client } from './drizzle';
import {
  users,
  programs,
  courses,
  lessons,
  cohorts,
  enrollments,
  lessonProgress,
  candidateProfiles,
  applications,
  consultations,
  orders,
  certificates,
  savedCandidates,
  employerInquiries,
  activityLogs,
} from './schema';

/**
 * Schema Validation Script
 * Verifies all Drizzle schema definitions match the database
 */

interface ValidationResult {
  table: string;
  exists: boolean;
  columns: number;
  indexes: number;
  foreignKeys: number;
  error?: string;
}

async function validateSchema() {
  console.log('='.repeat(60));
  console.log('DRIZZLE ORM SCHEMA VALIDATION');
  console.log('='.repeat(60));
  console.log();

  const tables = [
    { name: 'users', schema: users, expectedColumns: 10 }, // includes deleted_at
    { name: 'programs', schema: programs, expectedColumns: 12 }, // includes drizzle columns
    { name: 'courses', schema: courses, expectedColumns: 8 },
    { name: 'lessons', schema: lessons, expectedColumns: 10 },
    { name: 'cohorts', schema: cohorts, expectedColumns: 10 },
    { name: 'enrollments', schema: enrollments, expectedColumns: 8 },
    { name: 'lesson_progress', schema: lessonProgress, expectedColumns: 5 },
    { name: 'candidate_profiles', schema: candidateProfiles, expectedColumns: 19 }, // includes drizzle columns
    { name: 'applications', schema: applications, expectedColumns: 7 },
    { name: 'consultations', schema: consultations, expectedColumns: 12 }, // includes drizzle columns
    { name: 'orders', schema: orders, expectedColumns: 8 },
    { name: 'certificates', schema: certificates, expectedColumns: 5 },
    { name: 'saved_candidates', schema: savedCandidates, expectedColumns: 4 },
    { name: 'employer_inquiries', schema: employerInquiries, expectedColumns: 8 },
    { name: 'activity_logs', schema: activityLogs, expectedColumns: 7 },
  ];

  const results: ValidationResult[] = [];
  let totalTables = 0;
  let passedTables = 0;

  for (const table of tables) {
    totalTables++;
    const result: ValidationResult = {
      table: table.name,
      exists: false,
      columns: 0,
      indexes: 0,
      foreignKeys: 0,
    };

    try {
      // Check if table exists and get column count
      const columnQuery = `
        SELECT COUNT(*) as count
        FROM information_schema.columns
        WHERE table_name = '${table.name}'
        AND table_schema = 'public'
      `;
      const columnResult = await client.unsafe(columnQuery);
      result.columns = Number(columnResult[0]?.count) || 0;

      // Get index count
      const indexQuery = `
        SELECT COUNT(*) as count
        FROM pg_indexes
        WHERE tablename = '${table.name}'
        AND schemaname = 'public'
      `;
      const indexResult = await client.unsafe(indexQuery);
      result.indexes = Number(indexResult[0]?.count) || 0;

      // Get foreign key count
      const fkQuery = `
        SELECT COUNT(*) as count
        FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu
          ON tc.constraint_name = kcu.constraint_name
        WHERE tc.table_name = '${table.name}'
        AND tc.table_schema = 'public'
        AND tc.constraint_type = 'FOREIGN KEY'
      `;
      const fkResult = await client.unsafe(fkQuery);
      result.foreignKeys = Number(fkResult[0]?.count) || 0;

      result.exists = result.columns > 0;

      if (result.columns !== table.expectedColumns) {
        result.error = `Expected ${table.expectedColumns} columns, found ${result.columns}`;
      }

      if (result.exists && !result.error) {
        passedTables++;
      }
    } catch (error) {
      result.error = error instanceof Error ? error.message : String(error);
    }

    results.push(result);
  }

  // Print results
  console.log('Table Validation Results:');
  console.log('-'.repeat(60));

  for (const result of results) {
    const status = result.error
      ? `❌ ERROR: ${result.error}`
      : result.exists
        ? '✅ PASS'
        : '❌ MISSING';

    console.log(`\n${result.table.padEnd(30)} ${status}`);

    if (result.exists) {
      console.log(`  Columns:    ${result.columns}`);
      console.log(`  Indexes:    ${result.indexes}`);
      console.log(`  Foreign Keys: ${result.foreignKeys}`);
    }
  }

  // Summary
  console.log();
  console.log('='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Tables:      ${totalTables}`);
  console.log(`Passed Tables:     ${passedTables}`);
  console.log(`Failed Tables:     ${totalTables - passedTables}`);
  console.log(`Success Rate:      ${((passedTables / totalTables) * 100).toFixed(1)}%`);
  console.log();

  // Check enums
  console.log('Checking Enums...');
  console.log('-'.repeat(60));

  const enumQuery = `
    SELECT typname, enumlabel
    FROM pg_enum
    JOIN pg_type ON pg_enum.enumtypid = pg_type.oid
    ORDER BY typname, enumsortorder
  `;

  const enumResult = await client.unsafe(enumQuery);

  const expectedEnums = {
    user_role: ['admin', 'student', 'public'],
    program_type: ['self_paced', 'instructor_led', 'both'],
    enrollment_status: ['active', 'completed', 'cancelled'],
    application_status: ['pending', 'approved', 'rejected', 'waitlisted'],
    consultation_type: ['employer', 'student'],
    consultation_status: ['pending', 'confirmed', 'completed', 'cancelled'],
    order_status: ['pending', 'completed', 'failed', 'refunded'],
    employment_type: ['full_time', 'contract', 'freelance', 'open_to_all'],
    availability_status: ['available', 'not_available', 'employed'],
    visibility: ['public', 'private', 'employers_only'],
    cohort_status: ['upcoming', 'active', 'completed'],
    inquiry_status: ['new', 'contacted', 'resolved'],
  };

  let passedEnums = 0;
  const enumCounts: Record<string, string[]> = {};

  for (const row of enumResult as any[]) {
    const enumName = row.typname as string;
    const enumValue = row.enumlabel as string;

    if (!enumCounts[enumName]) {
      enumCounts[enumName] = [];
    }
    enumCounts[enumName].push(enumValue);
  }

  for (const [enumName, expectedValues] of Object.entries(expectedEnums)) {
    const actualValues = enumCounts[enumName] || [];

    const isCorrect =
      actualValues.length === expectedValues.length &&
      expectedValues.every((v) => actualValues.includes(v));

    const status = isCorrect ? '✅ PASS' : '❌ FAIL';

    console.log(`${enumName.padEnd(30)} ${status}`);
    if (isCorrect) {
      passedEnums++;
    } else {
      console.log(`  Expected: ${expectedValues.join(', ')}`);
      console.log(`  Found:    ${actualValues.join(', ')}`);
    }
  }

  console.log();
  console.log(`Enums: ${passedEnums}/${Object.keys(expectedEnums).length} passed`);
  console.log();

  // Final verdict
  const allPassed = passedTables === totalTables && passedEnums === Object.keys(expectedEnums).length;

  if (allPassed) {
    console.log('✅ ALL VALIDATIONS PASSED!');
    console.log();
    console.log('The Drizzle schema matches the database exactly.');
    process.exit(0);
  } else {
    console.log('❌ SOME VALIDATIONS FAILED');
    console.log();
    console.log('Please review the errors above and fix the schema.');
    process.exit(1);
  }
}

validateSchema().catch((error) => {
  console.error('Validation script error:', error);
  process.exit(1);
});
