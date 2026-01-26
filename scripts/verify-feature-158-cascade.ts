import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyCascadeDelete() {
  const programId = 'bb77f92b-6ceb-4b96-a1f7-6ad7fbf60f24';

  console.log('=== Verifying Cascade Delete for Feature #158 ===\n');
  console.log(`Program ID: ${programId}\n`);

  // Step 1: Check if program is deleted
  console.log('Step 1: Checking if program is deleted...');
  const [program] = await db.select().from(programs).where(eq(programs.id, programId));

  if (program) {
    console.log('✗ FAILED: Program still exists!');
    console.log(`  Found: ${program.title}`);
    process.exit(1);
  }
  console.log('✓ Program successfully deleted\n');

  // Step 2: Check if courses are cascade deleted
  console.log('Step 2: Checking if courses are cascade deleted...');
  const coursesResult = await db.select().from(courses).where(eq(courses.programId, programId));

  if (coursesResult.length > 0) {
    console.log(`✗ FAILED: ${coursesResult.length} courses still exist!`);
    coursesResult.forEach(c => console.log(`  - ${c.title} (ID: ${c.id})`));
    process.exit(1);
  }
  console.log('✓ All courses successfully cascade deleted\n');

  // Step 3: Check specific course IDs to verify lessons are also deleted
  const course1Id = '81b6a44c-aa1b-4e97-b47c-e0b48f1d1217';
  const course2Id = '33016275-8e14-4ed0-abd7-0e958c991c15';

  console.log('Step 3: Checking if lessons are cascade deleted...');
  const lessonsCourse1 = await db.select().from(lessons).where(eq(lessons.courseId, course1Id));
  const lessonsCourse2 = await db.select().from(lessons).where(eq(lessons.courseId, course2Id));

  if (lessonsCourse1.length > 0 || lessonsCourse2.length > 0) {
    console.log('✗ FAILED: Lessons still exist!');
    console.log(`  Course 1 lessons: ${lessonsCourse1.length}`);
    console.log(`  Course 2 lessons: ${lessonsCourse2.length}`);
    process.exit(1);
  }
  console.log('✓ All lessons successfully cascade deleted\n');

  console.log('=== CASCADE DELETE VERIFICATION PASSED ✅ ===\n');
  console.log('Summary:');
  console.log('- Program deleted: YES');
  console.log('- Courses cascade deleted: YES (0 remaining)');
  console.log('- Lessons cascade deleted: YES (0 remaining)');
  console.log('\nFeature #158 is WORKING correctly! 🎉');

  process.exit(0);
}

verifyCascadeDelete().catch((error) => {
  console.error('Verification failed:', error);
  process.exit(1);
});
