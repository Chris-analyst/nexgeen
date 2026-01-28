import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../schema';
import 'dotenv/config';

async function runMigration() {
  console.log('🔄 Running migration: Create course_enrollments table...');

  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('POSTGRES_URL environment variable is not set');
  }

  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  try {
    // Create course_enrollments table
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

    // Create indexes
    await client`
      CREATE INDEX IF NOT EXISTS "course_enrollments_user_id_idx" ON "course_enrollments"("user_id")
    `;
    console.log('✅ Created index on user_id');

    await client`
      CREATE INDEX IF NOT EXISTS "course_enrollments_course_id_idx" ON "course_enrollments"("course_id")
    `;
    console.log('✅ Created index on course_id');

    // Add table and column comments
    await client`
      COMMENT ON TABLE "course_enrollments" IS 'Individual course enrollments - allows purchasing and completing courses separate from program enrollment'
    `;
    console.log('✅ Added table comment');

    await client`
      COMMENT ON COLUMN "course_enrollments"."user_id" IS 'Reference to the user who enrolled in the course'
    `;
    await client`
      COMMENT ON COLUMN "course_enrollments"."course_id" IS 'Reference to the course the user enrolled in'
    `;
    await client`
      COMMENT ON COLUMN "course_enrollments"."enrolled_at" IS 'Timestamp when the user enrolled in the course'
    `;
    await client`
      COMMENT ON COLUMN "course_enrollments"."completed_at" IS 'Timestamp when the user completed the course (null if not completed)'
    `;
    await client`
      COMMENT ON COLUMN "course_enrollments"."progress_percentage" IS 'Course completion percentage (0-100)'
    `;
    console.log('✅ Added column comments');

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

runMigration().catch(console.error);
