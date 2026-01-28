import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm';
import { postgres } from '@neondatabase/serverless';
import * as schema from './db/schema';

config();

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function checkEnrollmentCount() {
  // Check enrollment count for Feature 111 Test Course
  const courseId = '1c47dee5-fd00-49d5-87f2-6d21cb24fad2';

  // Get enrollments count for this course
  const enrollments = await db.execute(sql`
    SELECT COUNT(*) as count
    FROM course_enrollments
    WHERE course_id = ${courseId}
  `);

  console.log('Enrollment count for Feature 111 Test Course:', enrollments[0].count);

  await sql.end();
}

checkEnrollmentCount().catch(console.error);
