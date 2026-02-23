-- Feature #337: Create saved_courses table for wishlist functionality
CREATE TABLE IF NOT EXISTS "saved_courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> CREATE INDEX IF NOT EXISTS "saved_courses_user_course_unique" ON "saved_courses" ("user_id", "course_id");
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'saved_courses_user_id_users_id_fk'
    ) THEN
        ALTER TABLE "saved_courses" ADD CONSTRAINT "saved_courses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'saved_courses_course_id_courses_id_fk'
    ) THEN
        ALTER TABLE "saved_courses" ADD CONSTRAINT "saved_courses_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS "saved_courses_user_course_unique" ON "saved_courses" ("user_id", "course_id");
