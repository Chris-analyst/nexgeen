import { config } from 'dotenv';
import postgres from 'postgres';

config();
const sql = postgres(process.env.POSTGRES_URL!);

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #160...');

  const emailPattern = 'test-160-%';

  // Get users to delete
  const users = await sql`SELECT id FROM users WHERE email LIKE ${emailPattern}`;
  console.log(`Found ${users.length} test users to delete`);

  for (const user of users) {
    await sql`DELETE FROM lesson_progress WHERE user_id = ${user.id}`;
    await sql`DELETE FROM enrollments WHERE user_id = ${user.id}`;
    await sql`DELETE FROM users WHERE id = ${user.id}`;
  }

  // Delete test programs
  await sql`DELETE FROM lessons WHERE course_id IN (SELECT id FROM courses WHERE program_id IN (SELECT id FROM programs WHERE title LIKE ${'Test Program 160%'}))`;
  await sql`DELETE FROM courses WHERE program_id IN (SELECT id FROM programs WHERE title LIKE ${'Test Program 160%'})`;
  await sql`DELETE FROM programs WHERE title LIKE ${'Test Program 160%'}`;

  console.log('✓ Cleanup complete');
}

cleanupTestData().then(() => process.exit(0));
