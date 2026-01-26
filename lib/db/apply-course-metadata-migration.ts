import { db } from './drizzle';
import { sql } from 'drizzle-orm';

async function applyMigration() {
  try {
    console.log('Applying course metadata migration (language, hasCertificate)...');

    // Create course_language enum
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "course_language" AS ENUM ('english', 'spanish', 'french', 'german', 'other');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log('✓ Created course_language enum');

    // Add language column to courses table
    await db.execute(sql`
      DO $$ BEGIN
        ALTER TABLE "courses" ADD COLUMN "language" "course_language" NOT NULL DEFAULT 'english';
      EXCEPTION
        WHEN duplicate_column THEN null;
      END $$;
    `);
    console.log('✓ Added language column to courses');

    // Add hasCertificate column to courses table
    await db.execute(sql`
      DO $$ BEGIN
        ALTER TABLE "courses" ADD COLUMN "has_certificate" BOOLEAN NOT NULL DEFAULT true;
      EXCEPTION
        WHEN duplicate_column THEN null;
      END $$;
    `);
    console.log('✓ Added has_certificate column to courses');

    // Create index for language
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS "courses_language_idx" ON "courses"("language");
    `);
    console.log('✓ Created language index');

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

applyMigration()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
