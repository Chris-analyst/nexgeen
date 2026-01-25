import { client } from './drizzle';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const migrationSQL = fs.readFileSync(
  path.join(__dirname, 'migrations/0002_nexgeen_schema.sql'),
  'utf-8'
);

async function runMigration() {
  console.log('Running NexGeen schema migration...');
  console.log('Database URL:', process.env.POSTGRES_URL?.replace(/:[^:@]+@/, ':****@'));

  try {
    // Execute the migration SQL
    await client.unsafe(migrationSQL);
    console.log('✓ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
