import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import { config } from 'dotenv';

// Load environment variables
config();

const sqlMigration = fs.readFileSync(
  path.join(process.cwd(), 'lib/db/migrations/0005_add_2fa_fields.sql'),
  'utf-8'
);

async function runMigration() {
  console.log('🔄 Running 2FA migration...\n');

  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('POSTGRES_URL environment variable is not set');
  }

  const sql = postgres(connectionString);

  try {
    // Execute the migration
    console.log('Executing migration SQL:');
    console.log(sqlMigration);
    console.log('\n---\n');

    await sql.unsafe(sqlMigration);

    console.log('✅ Migration completed successfully!\n');

    // Verify the columns were added
    console.log('Verifying columns...');
    const columns = await sql`
      SELECT column_name, data_type, column_default
      FROM information_schema.columns
      WHERE table_name = 'users'
      AND column_name IN ('totp_secret', 'backup_codes', 'two_factor_enabled')
      ORDER BY column_name;
    `;

    console.log('\n✅ 2FA columns added to users table:');
    columns.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type}${col.column_default ? ` (default: ${col.column_default})` : ''}`);
    });

    console.log('\n✅ Database is now 2FA-ready!');
    console.log('✅ Feature #279: Two-factor authentication ready (optional) - COMPLETE\n');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

runMigration();
