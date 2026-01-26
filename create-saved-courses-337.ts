import { db } from './lib/db/drizzle.js';
import { sql } from 'drizzle-orm';

async function createSavedCoursesTable() {
  console.log('Creating saved_courses table...');

  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS saved_courses (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL,
        course_id uuid NOT NULL,
        created_at timestamp DEFAULT now() NOT NULL,
        CONSTRAINT saved_courses_user_course_unique UNIQUE (user_id, course_id),
        CONSTRAINT saved_courses_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT saved_courses_course_id_courses_id_fk FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
      );
    `);

    console.log('✅ saved_courses table created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating saved_courses table:', error);
    process.exit(1);
  }
}

createSavedCoursesTable();
