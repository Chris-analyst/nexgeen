import { db } from '../lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function applyMigration() {
  console.log('Applying lesson draft fields migration...');

  try {
    // Check if draft_content column already exists
    const checkColumn = await db.execute(sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'lessons'
      AND column_name = 'draft_content'
    `);

    if (checkColumn && checkColumn.rowCount > 0) {
      console.log('Draft columns already exist, skipping migration.');
      return;
    }

    // Add draft content field
    await db.execute(sql`
      ALTER TABLE "lessons" ADD COLUMN "draft_content" text
    `);
    console.log('✓ Added draft_content column');

    // Add draft title field
    await db.execute(sql`
      ALTER TABLE "lessons" ADD COLUMN "draft_title" varchar(255)
    `);
    console.log('✓ Added draft_title column');

    // Add draft video URL field
    await db.execute(sql`
      ALTER TABLE "lessons" ADD COLUMN "draft_video_url" varchar(500)
    `);
    console.log('✓ Added draft_video_url column');

    // Add draft duration field
    await db.execute(sql`
      ALTER TABLE "lessons" ADD COLUMN "draft_duration_minutes" integer
    `);
    console.log('✓ Added draft_duration_minutes column');

    // Add draft updated timestamp
    await db.execute(sql`
      ALTER TABLE "lessons" ADD COLUMN "draft_updated_at" timestamp
    `);
    console.log('✓ Added draft_updated_at column');

    // Add index
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS "lessons_draft_updated_at_idx" ON "lessons"("draft_updated_at")
    `);
    console.log('✓ Added index on draft_updated_at');

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

applyMigration()
  .then(() => {
    console.log('\nDone!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nFatal error:', error);
    process.exit(1);
  });
