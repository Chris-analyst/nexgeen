-- Feature #318: Add instructor avatar URL to programs table
ALTER TABLE "programs" ADD COLUMN "instructor_avatar_url" varchar(500);
