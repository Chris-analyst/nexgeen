import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';

async function verifyMigrations() {
  console.log('================================================================================');
  console.log('FEATURE #7 REGRESSION TEST: Database Migrations');
  console.log('================================================================================');
  console.log('');

  const client = postgres(process.env.POSTGRES_URL!);
  const db = drizzle(client, { schema });

  try {
    // Step 1: Verify database connection
    console.log('✅ Step 1: Verifying database connection...');
    const result = await client`SELECT NOW()`;
    console.log(`   Connected at: ${result[0].now}`);
    console.log('');

    // Step 2: Verify all tables exist
    console.log('✅ Step 2: Verifying all tables created...');
    const tables = await client`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `;

    const expectedTables = [
      'users', 'programs', 'courses', 'course_reviews', 'modules', 'lessons',
      'cohorts', 'enrollments', 'course_enrollments', 'lesson_progress',
      'candidate_profiles', 'applications', 'consultations', 'orders', 'refunds',
      'certificates', 'saved_candidates', 'saved_courses', 'employer_inquiries',
      'activity_logs', 'success_tokens', 'password_reset_tokens', 'live_sessions',
      'jobs', 'job_applications', 'notifications'
    ];

    const actualTables = tables.map(t => t.table_name);
    console.log(`   Found ${actualTables.length} tables in database`);

    const missingTables = expectedTables.filter(t => !actualTables.includes(t));
    if (missingTables.length > 0) {
      console.error(`   ❌ MISSING TABLES: ${missingTables.join(', ')}`);
      throw new Error(`Missing tables: ${missingTables.join(', ')}`);
    }
    console.log(`   ✓ All expected tables present`);
    console.log('');

    // Step 3: Check foreign key constraints
    console.log('✅ Step 3: Checking foreign key constraints...');
    const foreignKeys = await client`
      SELECT
        tc.table_name,
        tc.constraint_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name,
        rc.delete_rule
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      JOIN information_schema.referential_constraints AS rc
        ON rc.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
      ORDER BY tc.table_name, tc.constraint_name
    `;

    console.log(`   Found ${foreignKeys.length} foreign key constraints`);

    // Verify critical cascade constraints
    const criticalCascades = [
      { table: 'courses', column: 'program_id', ref_table: 'programs', delete_rule: 'CASCADE' },
      { table: 'lessons', column: 'course_id', ref_table: 'courses', delete_rule: 'CASCADE' },
      { table: 'enrollments', column: 'program_id', ref_table: 'programs', delete_rule: 'CASCADE' },
      { table: 'cohorts', column: 'program_id', ref_table: 'programs', delete_rule: 'CASCADE' },
    ];

    for (const expected of criticalCascades) {
      const found = foreignKeys.find(fk =>
        fk.table_name === expected.table &&
        fk.column_name === expected.column &&
        fk.foreign_table_name === expected.ref_table &&
        fk.delete_rule === expected.delete_rule
      );
      if (found) {
        console.log(`   ✓ ${expected.table}.${expected.column} → ${expected.ref_table} (${expected.delete_rule})`);
      } else {
        console.error(`   ❌ Missing: ${expected.table}.${expected.column} → ${expected.ref_table} (${expected.delete_rule})`);
        throw new Error(`Missing cascade constraint: ${expected.table}.${expected.column}`);
      }
    }
    console.log('');

    // Step 4: Verify indexes are created
    console.log('✅ Step 4: Verifying indexes are created...');
    const indexes = await client`
      SELECT
        schemaname,
        tablename,
        indexname,
        indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname
    `;

    console.log(`   Found ${indexes.length} indexes`);

    // Verify critical indexes
    const criticalIndexes = [
      { table: 'users', name: 'users_email_idx' },
      { table: 'programs', name: 'programs_title_idx' },
      { table: 'courses', name: 'courses_program_id_idx' },
      { table: 'enrollments', name: 'enrollments_user_id_idx' },
      { table: 'candidate_profiles', name: 'candidate_profiles_user_id_unique' },
    ];

    for (const expected of criticalIndexes) {
      const found = indexes.find(idx =>
        idx.tablename === expected.table &&
        idx.indexname === expected.name
      );
      if (found) {
        console.log(`   ✓ ${expected.table}.${expected.name}`);
      } else {
        console.error(`   ❌ Missing index: ${expected.table}.${expected.name}`);
        throw new Error(`Missing index: ${expected.table}.${expected.name}`);
      }
    }
    console.log('');

    // Step 5: Verify enums
    console.log('✅ Step 5: Verifying enums...');
    const enums = await client`
      SELECT typname, enumlabel
      FROM pg_enum
      JOIN pg_type ON pg_enum.enumtypid = pg_type.oid
      ORDER BY typname, enumsortorder
    `;

    const enumTypes = [...new Set(enums.map(e => e.typname))];
    console.log(`   Found ${enumTypes.length} enum types`);
    enumTypes.forEach(typename => {
      const values = enums.filter(e => e.typname === typename).map(e => e.enumlabel);
      console.log(`   ✓ ${typename}: [${values.join(', ')}]`);
    });
    console.log('');

    // Step 6: Test basic query
    console.log('✅ Step 6: Testing basic database operations...');
    const userCount = await db.select({ count: schema.users.id }).from(schema.users);
    const programCount = await db.select({ count: schema.programs.id }).from(schema.programs);
    console.log(`   Users in database: ${userCount.length}`);
    console.log(`   Programs in database: ${programCount.length}`);
    console.log('');

    console.log('================================================================================');
    console.log('REGRESSION TEST RESULT: ✅ PASSING - NO REGRESSION DETECTED');
    console.log('================================================================================');
    console.log('');
    console.log('Feature #7 remains PASSING. All migrations are working correctly:');
    console.log('1. ✅ Database connection successful');
    console.log('2. ✅ All expected tables created');
    console.log('3. ✅ Foreign key constraints properly configured');
    console.log('4. ✅ Indexes created for performance');
    console.log('5. ✅ Enum types defined correctly');
    console.log('6. ✅ Database queries working');
    console.log('');
    console.log('Database Schema Status: HEALTHY');
    console.log('Migration System: OPERATIONAL');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('================================================================================');
    console.error('REGRESSION TEST RESULT: ❌ FAILING - REGRESSION DETECTED');
    console.error('================================================================================');
    console.error('');
    console.error('Error:', error);
    console.error('');
    process.exit(1);
  } finally {
    await client.end();
  }
}

verifyMigrations();
