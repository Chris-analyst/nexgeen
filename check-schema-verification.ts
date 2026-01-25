import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function checkSchema() {
  console.log('=== DRIZZLE ORM SCHEMA VERIFICATION ===\n');

  // Get all table names from PostgreSQL
  const result = await db.execute(sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE'
    ORDER BY table_name;
  `);

  const dbTables = result.rows.map((row: any) => row.table_name);

  console.log(`✓ Found ${dbTables.length} tables in database:`);
  dbTables.forEach((table: string) => console.log(`  - ${table}`));

  // Expected tables from schema
  const expectedTables = [
    'users',
    'programs',
    'courses',
    'lessons',
    'cohorts',
    'enrollments',
    'lesson_progress',
    'candidate_profiles',
    'applications',
    'consultations',
    'orders',
    'certificates',
    'saved_candidates',
    'employer_inquiries',
    'activity_logs'
  ];

  console.log(`\n✓ Expected ${expectedTables.length} tables from schema definition`);

  // Check for missing tables
  const missingTables = expectedTables.filter(t => !dbTables.includes(t));
  const extraTables = dbTables.filter((t: string) => !expectedTables.includes(t));

  if (missingTables.length > 0) {
    console.log(`\n❌ Missing tables: ${missingTables.join(', ')}`);
  } else {
    console.log('\n✅ All expected tables exist in database');
  }

  if (extraTables.length > 0) {
    console.log(`\n⚠️  Extra tables in DB: ${extraTables.join(', ')}`);
  }

  // Check enums
  const enumsResult = await db.execute(sql`
    SELECT typname
    FROM pg_type
    WHERE typtype = 'e'
    ORDER BY typname;
  `);

  const dbEnums = enumsResult.rows.map((row: any) => row.typname);
  console.log(`\n✓ Found ${dbEnums.length} enums in database`);

  const expectedEnums = [
    'user_role',
    'program_type',
    'enrollment_status',
    'application_status',
    'consultation_type',
    'consultation_status',
    'order_status',
    'employment_type',
    'availability_status',
    'visibility',
    'cohort_status',
    'inquiry_status'
  ];

  const missingEnums = expectedEnums.filter(e => !dbEnums.includes(e));

  if (missingEnums.length > 0) {
    console.log(`❌ Missing enums: ${missingEnums.join(', ')}`);
  } else {
    console.log('✅ All expected enums exist in database');
  }

  console.log('\n=== VERIFICATION COMPLETE ===');
  console.log(`\nSTATUS: ${missingTables.length === 0 && missingEnums.length === 0 ? '✅ PASSING' : '❌ FAILING'}`);

  process.exit(0);
}

checkSchema().catch(console.error);
