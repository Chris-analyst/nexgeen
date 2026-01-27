import { db } from './lib/db/drizzle';
import { users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTestData() {
  // Get a test user with student role
  const student = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature95_student_1769510565447@test.com'))
    .limit(1);

  console.log('Test Student User:');
  console.log('  ID:', student[0]?.id);
  console.log('  Email:', student[0]?.email);
  console.log('  Role:', student[0]?.role);

  // Get a published program
  const program = await db
    .select()
    .from(programs)
    .where(eq(programs.isPublished, true))
    .limit(1);

  console.log('\nPublished Program:');
  console.log('  ID:', program[0]?.id);
  console.log('  Title:', program[0]?.title);
  console.log('  Self-Paced Price:', program[0]?.selfPacedPrice);
}

checkTestData();
