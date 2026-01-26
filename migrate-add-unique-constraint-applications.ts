/**
 * Migration: Add unique constraint to applications table
 *
 * This migration adds a unique constraint on (user_id, cohort_id) to prevent
 * duplicate applications and protect against race conditions in cohort capacity.
 *
 * Feature: #244 - Cohort capacity race condition prevention
 */

import { db } from './lib/db/drizzle';
import { migrations } from './lib/db/migrations/schema';
import { sql } from 'drizzle-orm';

async function runMigration() {
  console.log('Starting migration: Add unique constraint to applications table...');

  try {
    // Check if constraint already exists
    const constraintCheck = await db.execute(sql`
      SELECT constraint_name
      FROM information_schema.table_constraints
      WHERE table_name = 'applications'
        AND constraint_name = 'applications_user_cohort_unique';
    `);

    if (constraintCheck && constraintCheck.length > 0) {
      console.log('✓ Unique constraint already exists');
      return;
    }

    // Add unique constraint
    console.log('Adding unique constraint on (user_id, cohort_id)...');
    await db.execute(sql`
      ALTER TABLE applications
      ADD CONSTRAINT applications_user_cohort_unique
      UNIQUE (user_id, cohort_id);
    `);

    console.log('✓ Migration completed successfully!');
    console.log('  - Added unique constraint: applications_user_cohort_unique');
    console.log('  - Prevents duplicate applications from same user to same cohort');
    console.log('  - Protects against race conditions in cohort capacity');

  } catch (error: any) {
    console.error('Migration failed:', error);

    if (error.message?.includes('already exists')) {
      console.log('✓ Constraint already exists, skipping...');
      return;
    }

    if (error.message?.includes('duplicate key')) {
      console.log('⚠ Warning: Duplicate applications exist in database');
      console.log('  Cleaning up duplicate applications...');

      // Remove duplicate applications, keeping the earliest one
      await db.execute(sql`
        DELETE FROM applications
        WHERE id NOT IN (
          SELECT MIN(id)
          FROM applications
          GROUP BY user_id, cohort_id
        );
      `);

      console.log('✓ Duplicates removed. Retrying constraint addition...');

      // Retry adding constraint
      await db.execute(sql`
        ALTER TABLE applications
        ADD CONSTRAINT applications_user_cohort_unique
        UNIQUE (user_id, cohort_id);
      `);

      console.log('✓ Migration completed successfully after cleanup!');
      return;
    }

    throw error;
  }
}

// Run migration
runMigration()
  .then(() => {
    console.log('\n✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  });
