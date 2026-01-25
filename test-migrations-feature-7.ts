import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.POSTGRES_URL) {
  console.error('❌ POSTGRES_URL environment variable is not set');
  process.exit(1);
}

async function verifyMigrations() {
  console.log('🔍 Verifying Feature #7: Database migrations run successfully\n');
  console.log('📍 Database:', process.env.POSTGRES_URL.split('@')[1]?.split('?')[0] || 'unknown');

  const client = postgres(process.env.POSTGRES_URL);
  const db = drizzle(client, { schema });

  try {
    // Test 1: Verify all tables exist and are accessible
    console.log('Test 1: Verifying all tables exist...');
    const tables = [
      'users', 'candidate_profiles', 'programs', 'courses', 'lessons',
      'cohorts', 'enrollments', 'lesson_progress', 'applications',
      'consultations', 'orders', 'certificates', 'saved_candidates',
      'employer_inquiries', 'activity_logs'
    ];

    let accessibleTables = 0;
    for (const table of tables) {
      try {
        // Try to select from each table (limit 1 to avoid data issues)
        await client.unsafe(`SELECT 1 FROM "${table}" LIMIT 1`);
        console.log(`  ✓ ${table} - accessible`);
        accessibleTables++;
      } catch (error: any) {
        console.log(`  ✗ ${table} - ERROR: ${error.message}`);
      }
    }

    console.log(`\nResult: ${accessibleTables}/${tables.length} tables accessible\n`);

    // Test 2: Check foreign key constraints
    console.log('Test 2: Checking foreign key constraints...');
    const constraintsQuery = `
      SELECT
        tc.table_name,
        tc.constraint_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
      ORDER BY tc.table_name;
    `;

    const constraints = await client.unsafe(constraintsQuery);
    console.log(`  Found ${constraints.length} foreign key constraints\n`);

    // Test 3: Verify indexes
    console.log('Test 3: Verifying indexes...');
    const indexesQuery = `
      SELECT
        schemaname,
        tablename,
        indexname,
        indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `;

    const indexes = await client.unsafe(indexesQuery);
    console.log(`  Found ${indexes.length} indexes\n`);

    // Test 4: Check enums
    console.log('Test 4: Checking custom enums...');
    const enumsQuery = `
      SELECT typname, enumlabel
      FROM pg_enum
      JOIN pg_type ON pg_enum.enumtypid = pg_type.oid
      ORDER BY typname, enumsortorder;
    `;

    const enums = await client.unsafe(enumsQuery);
    const enumTypes = [...new Set(enums.map((e: any) => e.typname))];
    console.log(`  Found ${enumTypes.length} enum types:\n`);
    enumTypes.forEach((type: string) => {
      const values = enums
        .filter((e: any) => e.typname === type)
        .map((e: any) => e.enumlabel);
      console.log(`    ${type}: ${values.join(', ')}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('FEATURE #7 VERIFICATION RESULTS');
    console.log('='.repeat(60));

    const allTestsPassed =
      accessibleTables === tables.length &&
      constraints.length > 0 &&
      indexes.length > 0 &&
      enumTypes.length > 0;

    if (allTestsPassed) {
      console.log('✅ PASS - All database migrations verified successfully');
      console.log(`   - ${accessibleTables}/${tables.length} tables accessible`);
      console.log(`   - ${constraints.length} foreign key constraints`);
      console.log(`   - ${indexes.length} indexes`);
      console.log(`   - ${enumTypes.length} enum types`);
    } else {
      console.log('❌ FAIL - Some migration checks failed');
    }

    console.log('='.repeat(60) + '\n');

    process.exit(allTestsPassed ? 0 : 1);

  } catch (error) {
    console.error('Fatal error during migration verification:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

verifyMigrations();
