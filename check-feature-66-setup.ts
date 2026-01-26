import { db } from './lib/db/drizzle';
import { users, programs, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkFeature66Setup() {
  console.log('Checking setup for Feature #66: Enrollment record persists after payment\n');

  // Check for test students
  const testStudents = await db.select().from(users).where(eq(users.email, 'feature66.student@test.com'));
  console.log('Test students:', testStudents.length);

  if (testStudents.length > 0) {
    const student = testStudents[0];
    console.log('Student ID:', student.id);
    console.log('Student name:', student.name);
    console.log('Student email:', student.email);

    // Check existing enrollments
    const studentEnrollments = await db.select().from(enrollments).where(eq(enrollments.userId, student.id));
    console.log('\nStudent enrollments:', studentEnrollments.length);
    studentEnrollments.forEach(e => {
      console.log(`  - Program: ${e.programId}, Status: ${e.status}`);
    });
  }

  // Check available programs
  const allPrograms = await db.select().from(programs);
  console.log('\nAvailable programs:', allPrograms.length);
  allPrograms.forEach(p => {
    console.log(`  - ${p.name} (ID: ${p.id}, Price: $${p.price})`);
  });

  process.exit(0);
}

checkFeature66Setup().catch(console.error);
