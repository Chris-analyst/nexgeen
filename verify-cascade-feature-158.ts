import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const PROGRAM_ID = '17c1e059-55c9-403c-9f02-fb934292b6bb';
const COURSE_1_ID = '3b55ba30-e2e2-4ba6-9fb8-6ac87396c62f';
const COURSE_2_ID = 'd8eecf24-88b2-47ea-854c-3f92e28f28ca';
const LESSON_1_ID = '34f973ec-d3eb-4286-a9cc-edf3d9f04232';
const LESSON_2_ID = '81f46ac9-b898-4b8f-9be5-8baa31fc7d73';
const LESSON_3_ID = 'b3bb4cde-52ea-40ab-af91-3815d29179c0';
const LESSON_4_ID = 'bf935ab8-926a-4f13-9871-498138e3f62f';

async function verifyCascadeDeletion() {
  console.log('=== VERIFYING CASCADE DELETION FOR FEATURE #158 ===\n');

  // Step 1: Check if program is deleted
  console.log('Step 1: Checking if program is deleted...');
  const programCheck = await db.select().from(programs).where(eq(programs.id, PROGRAM_ID));
  if (programCheck.length === 0) {
    console.log('✅ PASS: Program deleted successfully');
  } else {
    console.log('❌ FAIL: Program still exists in database!');
    return false;
  }

  // Step 2: Check if courses are deleted
  console.log('\nStep 2: Checking if courses are deleted (cascade)...');
  const course1Check = await db.select().from(courses).where(eq(courses.id, COURSE_1_ID));
  const course2Check = await db.select().from(courses).where(eq(courses.id, COURSE_2_ID));

  if (course1Check.length === 0 && course2Check.length === 0) {
    console.log('✅ PASS: Both courses deleted successfully (cascade worked)');
  } else {
    console.log('❌ FAIL: Some courses still exist!');
    if (course1Check.length > 0) console.log('  - Course 1 still exists');
    if (course2Check.length > 0) console.log('  - Course 2 still exists');
    return false;
  }

  // Step 3: Check if lessons are deleted
  console.log('\nStep 3: Checking if lessons are deleted (cascade)...');
  const lesson1Check = await db.select().from(lessons).where(eq(lessons.id, LESSON_1_ID));
  const lesson2Check = await db.select().from(lessons).where(eq(lessons.id, LESSON_2_ID));
  const lesson3Check = await db.select().from(lessons).where(eq(lessons.id, LESSON_3_ID));
  const lesson4Check = await db.select().from(lessons).where(eq(lessons.id, LESSON_4_ID));

  const allLessonsDeleted =
    lesson1Check.length === 0 &&
    lesson2Check.length === 0 &&
    lesson3Check.length === 0 &&
    lesson4Check.length === 0;

  if (allLessonsDeleted) {
    console.log('✅ PASS: All 4 lessons deleted successfully (cascade worked)');
  } else {
    console.log('❌ FAIL: Some lessons still exist!');
    if (lesson1Check.length > 0) console.log('  - Lesson 1 still exists');
    if (lesson2Check.length > 0) console.log('  - Lesson 2 still exists');
    if (lesson3Check.length > 0) console.log('  - Lesson 3 still exists');
    if (lesson4Check.length > 0) console.log('  - Lesson 4 still exists');
    return false;
  }

  console.log('\n=== ALL CASCADE DELETION TESTS PASSED ✅ ===\n');
  console.log('Summary:');
  console.log('  - 1 program deleted');
  console.log('  - 2 courses deleted (cascade from program)');
  console.log('  - 4 lessons deleted (cascade from courses)');
  console.log('\nFeature #158 is WORKING CORRECTLY!');
  return true;
}

verifyCascadeDeletion()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Error verifying cascade deletion:', error);
    process.exit(1);
  });
