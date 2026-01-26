import { db } from '../lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function migrate() {
  console.log('Creating modules table...');

  // Create modules table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "modules" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
      "title" varchar(255) NOT NULL,
      "description" text,
      "order_index" integer NOT NULL DEFAULT 0,
      "created_at" timestamp NOT NULL DEFAULT NOW(),
      "updated_at" timestamp NOT NULL DEFAULT NOW()
    );
  `);

  // Create indexes
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "modules_course_id_idx" ON "modules"("course_id");
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "modules_order_idx" ON "modules"("order_index");
  `);

  // Add module_id column to lessons
  await db.execute(sql`
    ALTER TABLE "lessons" ADD COLUMN IF NOT EXISTS "module_id" uuid REFERENCES "modules"("id") ON DELETE SET NULL;
  `);

  // Create index for module_id
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "lessons_module_id_idx" ON "lessons"("module_id");
  `);

  console.log('✅ Migration completed successfully!');
  process.exit(0);
}

migrate().catch((error) => {
  console.error('❌ Migration failed:', error);
  process.exit(1);
});
