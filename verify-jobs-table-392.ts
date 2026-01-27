import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';
import { sql } from 'drizzle-orm';

async function verifyJobsTable() {
  try {
    console.log('Verifying jobs table creation...');

    // Check if table exists
    const result = await db.execute(sql`
      SELECT table_name, column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'jobs'
      ORDER BY ordinal_position;
    `);

    if (!result || result.length === 0) {
      console.error('❌ Jobs table not found!');
      process.exit(1);
    }

    console.log('\n✅ Jobs table exists with the following columns:\n');
    result.forEach((row: any) => {
      console.log(`  - ${row.column_name}: ${row.data_type} ${row.is_nullable === 'YES' ? '(nullable)' : '(NOT NULL)'}`);
    });

    // Check if job_status enum exists
    const enumResult = await db.execute(sql`
      SELECT enumlabel
      FROM pg_enum
      WHERE enumtypid = 'job_status'::regtype
      ORDER BY enumsortorder;
    `);

    if (!enumResult || enumResult.length === 0) {
      console.error('\n❌ job_status enum not found!');
      process.exit(1);
    }

    console.log('\n✅ job_status enum exists with values:\n');
    enumResult.forEach((row: any) => {
      console.log(`  - ${row.enumlabel}`);
    });

    // Check if indexes exist
    const indexResult = await db.execute(sql`
      SELECT indexname
      FROM pg_indexes
      WHERE tablename = 'jobs';
    `);

    console.log('\n✅ Indexes created:\n');
    indexResult.forEach((row: any) => {
      console.log(`  - ${row.indexname}`);
    });

    console.log('\n🎉 All verification checks passed!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyJobsTable();
