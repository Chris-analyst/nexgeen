import { db } from './drizzle';
import { sql } from 'drizzle-orm';

async function applyMigration() {
  try {
    console.log('Applying course level and category migration...');

    // Create enums (wrap in DO block to handle if exists)
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "course_level" AS ENUM ('beginner', 'intermediate', 'advanced');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log('✓ Created course_level enum');

    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "course_category" AS ENUM ('cad', 'fea_analysis', 'design', 'programming', 'management', 'other');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log('✓ Created course_category enum');

    // Add columns to courses table
    await db.execute(sql`
      DO $$ BEGIN
        ALTER TABLE "courses" ADD COLUMN "level" "course_level" NOT NULL DEFAULT 'beginner';
      EXCEPTION
        WHEN duplicate_column THEN null;
      END $$;
    `);
    console.log('✓ Added level column to courses');

    await db.execute(sql`
      DO $$ BEGIN
        ALTER TABLE "courses" ADD COLUMN "category" "course_category" NOT NULL DEFAULT 'other';
      EXCEPTION
        WHEN duplicate_column THEN null;
      END $$;
    `);
    console.log('✓ Added category column to courses');

    // Create indexes
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS "courses_level_idx" ON "courses"("level");
    `);
    console.log('✓ Created level index');

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS "courses_category_idx" ON "courses"("category");
    `);
    console.log('✓ Created category index');

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

applyMigration()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
