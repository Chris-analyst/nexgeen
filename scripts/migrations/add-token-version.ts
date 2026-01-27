/**
 * Migration: Add tokenVersion field to users table
 * Purpose: Support concurrent login handling (Feature #28)
 *
 * When a user logs in, tokenVersion is incremented.
 * JWT tokens include the tokenVersion. Old tokens with
 * mismatched versions are rejected, invalidating old sessions.
 */

import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';

async function up() {
  console.log('Adding tokenVersion column to users table...');

  try {
    await db.execute(sql`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1;
    `);
    console.log('✅ tokenVersion column added successfully');

    // Initialize existing users with tokenVersion = 1
    await db.execute(sql`
      UPDATE users
      SET token_version = 1
      WHERE token_version IS NULL;
    `);
    console.log('✅ Existing users initialized with tokenVersion = 1');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

async function down() {
  console.log('Removing tokenVersion column from users table...');

  try {
    await db.execute(sql`
      ALTER TABLE users
      DROP COLUMN IF EXISTS token_version;
    `);
    console.log('✅ tokenVersion column removed successfully');
  } catch (error) {
    console.error('❌ Rollback failed:', error);
    throw error;
  }
}

// Run migration
const command = process.argv[2];

if (command === 'up') {
  up()
    .then(() => {
      console.log('Migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
} else if (command === 'down') {
  down()
    .then(() => {
      console.log('Rollback completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Rollback failed:', error);
      process.exit(1);
    });
} else {
  console.log('Usage: npx tsx add-token-version.ts [up|down]');
  process.exit(1);
}
