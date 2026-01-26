import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function verifySchemaConstraints() {
  console.log('=== Feature #164 Schema Constraint Verification ===\n');

  // Check foreign key constraints on applications table
  const constraintsQuery = sql`
    SELECT
      tc.constraint_name,
      tc.table_name,
      kcu.column_name,
      ccu.table_name AS foreign_table_name,
      ccu.column_name AS foreign_column_name,
      rc.delete_rule
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints AS rc
      ON rc.constraint_name = tc.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_name = 'applications'
      AND kcu.column_name = 'cohort_id'
  `;

  const result = await db.execute(constraintsQuery);

  console.log('Foreign Key Constraint on applications.cohortId:\n');

  if (result.rows.length > 0) {
    result.rows.forEach(row => {
      console.log(`  Constraint: ${row.constraint_name}`);
      console.log(`  From: ${row.table_name}.${row.column_name}`);
      console.log(`  To: ${row.foreign_table_name}.${row.foreign_column_name}`);
      console.log(`  On Delete: ${row.delete_rule}`);
    });
  } else {
    console.log('  No constraint found!');
  }

  console.log('\n=== Verification Complete ===');
}

verifySchemaConstraints().catch(console.error);
