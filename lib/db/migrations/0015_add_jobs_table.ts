import { db } from '../drizzle';
import fs from 'fs';
import path from 'path';

async function runMigration() {
  try {
    console.log('Running migration: 0015_add_jobs_table.sql');

    const migrationPath = path.join(__dirname, '0015_add_jobs_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    await db.execute(migrationSQL);

    console.log('✅ Migration completed successfully!');
    console.log('Created jobs table with fields:');
    console.log('  - id (UUID, primary key)');
    console.log('  - title (VARCHAR 255)');
    console.log('  - company (VARCHAR 255)');
    console.log('  - location (VARCHAR 255)');
    console.log('  - employment_type (ENUM: full_time, contract, freelance, open_to_all)');
    console.log('  - description (TEXT)');
    console.log('  - requirements (TEXT)');
    console.log('  - salary_min (DECIMAL 10,2)');
    console.log('  - salary_max (DECIMAL 10,2)');
    console.log('  - application_url (VARCHAR 500)');
    console.log('  - application_email (VARCHAR 255)');
    console.log('  - status (ENUM: active, closed, expired)');
    console.log('  - created_at (TIMESTAMP)');
    console.log('  - updated_at (TIMESTAMP)');
    console.log('');
    console.log('Indexes created:');
    console.log('  - jobs_status_idx');
    console.log('  - jobs_employment_type_idx');
    console.log('  - jobs_location_idx');
    console.log('  - jobs_company_idx');

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
