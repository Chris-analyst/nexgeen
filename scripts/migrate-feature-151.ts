import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db } from './lib/db/drizzle';

/**
 * Migration for Feature #151: Back and resubmit prevention
 *
 * Creates the success_tokens table to prevent form resubmission
 * when users navigate back and forward in the browser.
 */
async function main() {
  console.log('=== Creating migration for Feature #151 ===');
  console.log('Adding success_tokens table...');

  try {
    await migrate(db, { migrationsFolder: './migrations' });
    console.log('✅ Migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

main();
