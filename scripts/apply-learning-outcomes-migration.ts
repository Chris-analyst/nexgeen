import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

async function migrate() {
  console.log('Adding learning_outcomes column to courses table...');

  try {
    // Add the learning_outcomes column
    await sql`
      ALTER TABLE courses
      ADD COLUMN IF NOT EXISTS learning_outcomes jsonb;
    `;
    console.log('✅ Added learning_outcomes column');

    // Create GIN index for faster queries
    await sql`
      CREATE INDEX IF NOT EXISTS courses_learning_outcomes_idx
      ON courses USING gin(learning_outcomes);
    `;
    console.log('✅ Created GIN index on learning_outcomes');

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
