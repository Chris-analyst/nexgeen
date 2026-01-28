import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm';
import { postgres } from '@neondatabase/serverless';
import * as schema from './db/schema';

config();

const sql = postgres(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function findProgramWithCourses() {
  const result = await db.execute(sql`
    SELECT p.id, p.title, COUNT(c.id) as course_count
    FROM programs p
    LEFT JOIN courses c ON c.program_id = p.id
    GROUP BY p.id, p.title
    HAVING COUNT(c.id) > 0
    ORDER BY course_count DESC
    LIMIT 5
  `);
  console.log('Programs with courses:');
  result.forEach((r: any) => console.log(`  ${r.title}: /programs/${r.id} (${r.course_count} courses)`));
  await sql.end();
}

findProgramWithCourses().catch(console.error);
