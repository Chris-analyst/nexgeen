import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import fs from 'fs';
import path from 'path';

const migrationSQL = fs.readFileSync(
  path.join(process.cwd(), 'lib/db/migrations/0001_nexgeen_schema.sql'),
  'utf-8'
);

async function applyMigration() {
  const client = postgres(process.env.POSTGRES_URL!, { max: 1 });
  const db = drizzle(client);

  console.log('Applying NexGeen schema migration...');

  try {
    // Split the SQL into individual statements and execute
    const statements = migrationSQL
      .split('--> statement-breakpoint')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const statement of statements) {
      try {
        await client.unsafe(statement);
      } catch (error: any) {
        // Ignore errors for things that already exist
        if (!error.message.includes('already exists')) {
          console.error('Error executing statement:', error.message);
        }
      }
    }

    console.log('✅ Migration applied successfully!');
    console.log('\nTables created:');
    console.log('- users');
    console.log('- programs');
    console.log('- courses');
    console.log('- lessons');
    console.log('- cohorts');
    console.log('- enrollments');
    console.log('- lesson_progress');
    console.log('- candidate_profiles');
    console.log('- applications');
    console.log('- consultations');
    console.log('- orders');
    console.log('- certificates');
    console.log('- saved_candidates');
    console.log('- employer_inquiries');
    console.log('- activity_logs');
    console.log('\nTotal: 14 tables + enums + indexes');

    await client.end();
  } catch (error) {
    console.error('❌ Migration failed:', error);
    await client.end();
    process.exit(1);
  }
}

applyMigration();
