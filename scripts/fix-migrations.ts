import 'dotenv/config';
import postgres from 'postgres';

/**
 * This script creates the Drizzle migration tracking table
 * and marks the existing migrations as applied.
 *
 * This establishes a proper migration baseline for the database.
 */

async function fixMigrationTracking() {
  console.log('=== FIXING DRIZZLE MIGRATION TRACKING ===\n');

  const sql = postgres(process.env.POSTGRES_URL!, { max: 1 });

  try {
    console.log('Step 1: Check if drizzle migration table exists\n');

    const tables = await sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name = 'drizzle_migrations';
    `;

    if (tables.length > 0) {
      console.log('✓ drizzle_migrations table already exists');
    } else {
      console.log('Creating drizzle_migrations table...');

      // Create the migration tracking table
      await sql`
        CREATE TABLE "drizzle_migrations" (
          "id" SERIAL PRIMARY KEY,
          "created_at" timestamp with time zone DEFAULT now() NOT NULL,
          "name" text NOT NULL,
          "hash" text NOT NULL,
          "created_by" text DEFAULT 'unknown'
        );
      `;

      console.log('✓ Created drizzle_migrations table');
    }

    console.log('\nStep 2: Get migration hashes from meta folder\n');

    // Read the migration journal
    const fs = await import('fs/promises');
    const journalPath = 'lib/db/migrations/meta/_journal.json';
    const journalContent = await fs.readFile(journalPath, 'utf-8');
    const journal = JSON.parse(journalContent);

    console.log(`Found ${journal.entries.length} migration entries:`);
    journal.entries.forEach((entry: any) => {
      console.log(`  - ${entry.tag} (${new Date(entry.when).toISOString()})`);
    });

    console.log('\nStep 3: Mark migrations as applied\n');

    // For each migration in the journal, insert a record
    for (const entry of journal.entries) {
      // Read the snapshot to get the hash
      const snapshotPath = `lib/db/migrations/meta/${String(entry.idx).padStart(4, '0')}_snapshot.json`;
      const snapshotContent = await fs.readFile(snapshotPath, 'utf-8');
      const snapshot = JSON.parse(snapshotContent);

      // Create a hash from the snapshot
      const crypto = await import('crypto');
      const hash = crypto.createHash('sha256').update(snapshotContent).digest('hex');

      // Check if already applied
      const existing = await sql`
        SELECT * FROM drizzle_migrations
        WHERE name = ${entry.tag}
      `;

      if (existing.length > 0) {
        console.log(`  ✓ ${entry.tag} already marked as applied`);
      } else {
        await sql`
          INSERT INTO drizzle_migrations (name, hash, created_by)
          VALUES (${entry.tag}, ${hash}, 'migration-fix-script')
        `;
        console.log(`  ✓ Marked ${entry.tag} as applied`);
      }
    }

    console.log('\nStep 4: Verify migration tracking\n');

    const appliedMigrations = await sql`
      SELECT * FROM drizzle_migrations
      ORDER BY created_at
    `;

    console.log(`Applied migrations (${appliedMigrations.length}):`);
    appliedMigrations.forEach((m: any) => {
      console.log(`  - ${m.name} (${m.hash.substring(0, 8)}...)`);
    });

    console.log('\n✅ Migration tracking is now properly configured!');
    console.log('\nNext steps:');
    console.log('1. Use "drizzle-kit generate" to create new migrations');
    console.log('2. Use "drizzle-kit migrate" to apply them');
    console.log('3. DO NOT use "drizzle-kit push" on production databases');

    await sql.end();
  } catch (error) {
    console.error('Error:', error);
    await sql.end();
    process.exit(1);
  }
}

fixMigrationTracking();
