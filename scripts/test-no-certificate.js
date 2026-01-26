import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { courses } from '../lib/db/schema.js';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nexgeen';
const sql = postgres(connectionString);
const db = drizzle(sql);

async function testNoCertificate() {
  // Update Test Course 243 to have no certificate
  await db.update(courses)
    .set({ hasCertificate: false })
    .where(courses.id.eq('67e87332-a3e4-4895-aa27-bd2e51c99355'));

  console.log('Updated Test Course 243 to hasCertificate = false');

  // Verify the update
  const course = await db.select({
    id: courses.id,
    title: courses.title,
    hasCertificate: courses.hasCertificate
  }).from(courses).where(courses.id.eq('67e87332-a3e4-4895-aa27-bd2e51c99355'));

  console.log('Course data:', course);

  await sql.end();
}

testNoCertificate().catch(console.error);
