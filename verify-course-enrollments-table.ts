import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import 'dotenv/config';

async function verifyTable() {
  console.log('🔍 Checking if course_enrollments table exists...');

  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('POSTGRES_URL environment variable is not set');
  }

  const client = postgres(connectionString);

  try {
    const result = await client`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name = 'course_enrollments'
    `;

    if (result.length > 0) {
      console.log('✅ course_enrollments table exists');

      // Check columns
      const columns = await client`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'course_enrollments'
        ORDER BY ordinal_position
      `;

      console.log('\n📋 Columns:');
      columns.forEach((col: any) => {
        console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });

      // Check indexes
      const indexes = await client`
        SELECT indexname
        FROM pg_indexes
        WHERE tablename = 'course_enrollments'
      `;

      console.log('\n📇 Indexes:');
      indexes.forEach((idx: any) => {
        console.log(`  - ${idx.indexname}`);
      });

      // Check if any data exists
      const count = await client`SELECT COUNT(*) as count FROM course_enrollments`;
      console.log(`\n📊 Current records: ${count[0].count}`);

    } else {
      console.log('❌ course_enrollments table does not exist');
      console.log('Running migration...');

      // Run the migration
      await client`
        CREATE TABLE IF NOT EXISTS "course_enrollments" (
          "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
          "course_id" UUID NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
          "enrolled_at" TIMESTAMP NOT NULL DEFAULT NOW(),
          "completed_at" TIMESTAMP,
          "progress_percentage" INTEGER NOT NULL DEFAULT 0,
          CONSTRAINT "course_enrollments_user_course_unique" UNIQUE ("user_id", "course_id")
        )
      `;
      console.log('✅ Created course_enrollments table');

      await client`
        CREATE INDEX IF NOT EXISTS "course_enrollments_user_id_idx" ON "course_enrollments"("user_id")
      `;
      console.log('✅ Created index on user_id');

      await client`
        CREATE INDEX IF NOT EXISTS "course_enrollments_course_id_idx" ON "course_enrollments"("course_id")
      `;
      console.log('✅ Created index on course_id');
    }

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await client.end();
  }
}

verifyTable().catch(console.error);
