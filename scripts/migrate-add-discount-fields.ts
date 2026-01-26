import { db } from '../lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function migrate() {
  console.log('Adding discount fields to programs table...');

  try {
    // Add discount_percentage column
    await db.execute(sql`
      ALTER TABLE "programs"
      ADD COLUMN IF NOT EXISTS "discount_percentage" integer NOT NULL DEFAULT 0
    `);
    console.log('✓ Added discount_percentage column');

    // Add discount_valid_until column
    await db.execute(sql`
      ALTER TABLE "programs"
      ADD COLUMN IF NOT EXISTS "discount_valid_until" timestamp
    `);
    console.log('✓ Added discount_valid_until column');

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
