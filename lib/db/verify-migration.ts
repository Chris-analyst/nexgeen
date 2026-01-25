import { client } from './drizzle';
import dotenv from 'dotenv';

dotenv.config();

async function verifyMigration() {
  console.log('Verifying migration...\n');

  try {
    // Get list of all tables
    const tables = await client`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;

    console.log('✓ Tables created:', tables.length);
    console.log('Tables:', tables.map(t => t.table_name).join(', '));
    console.log();

    // Expected tables
    const expectedTables = [
      'users', 'programs', 'courses', 'lessons', 'cohorts',
      'enrollments', 'lesson_progress', 'candidate_profiles',
      'applications', 'consultations', 'orders', 'certificates',
      'saved_candidates', 'employer_inquiries', 'activity_logs'
    ];

    const missingTables = expectedTables.filter(
      t => !tables.some((table: any) => table.table_name === t)
    );

    if (missingTables.length > 0) {
      console.error('✗ Missing tables:', missingTables.join(', '));
      process.exit(1);
    }

    console.log('✓ All expected tables present');
    console.log();

    // Check foreign keys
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

    console.log('✓ Foreign key constraints:', foreignKeys.length);
    console.log();

    // Check indexes
    const indexes = await client`
      SELECT
        tablename,
        indexname,
        indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname
    `;

    console.log('✓ Indexes created:', indexes.length);
    console.log();

    // Check enums
    const enums = await client`
      SELECT typname
      FROM pg_type
      WHERE typtype = 'e'
      ORDER BY typname
    `;

    console.log('✓ Enums created:', enums.length);
    console.log('Enums:', enums.map((e: any) => e.typename).join(', '));
    console.log();

    // Sample data check - verify we can query each table
    console.log('Testing table access...');
    const userCount = await client`SELECT COUNT(*) FROM users`;
    console.log('✓ users table accessible, count:', userCount[0].count);

    const programCount = await client`SELECT COUNT(*) FROM programs`;
    console.log('✓ programs table accessible, count:', programCount[0].count);

    console.log();
    console.log('✓ Migration verification completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Verification failed:', error);
    process.exit(1);
  }
}

verifyMigration();
