/**
 * Feature #158: Program deletion cascades to courses and lessons
 * Regression Test Script
 *
 * This script tests that:
 * 1. When a program is deleted, all related courses are deleted
 * 2. When courses are deleted, all related lessons are deleted
 * 3. The cascade works correctly through the foreign key constraints
 */

import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

interface TestRecord {
  programId: string;
  courseId: string;
  lessonId: string;
}

async function testCascadeDelete() {
  console.log('================================================================================');
  console.log('FEATURE #158 REGRESSION TEST: Program Deletion Cascade');
  console.log('================================================================================\n');

  let testRecord: TestRecord | null = null;

  try {
    // STEP 1: Create a test program with courses and lessons
    console.log('STEP 1: Creating test program with courses and lessons...');

    const [program] = await db.insert(programs).values({
      title: 'Cascade Test Program 158',
      slug: 'cascade-test-program-158',
      description: 'Test program for cascade delete feature',
      shortDescription: 'Cascade test',
      type: 'self_paced',
      category: 'Other',
      level: 'Beginner',
      duration: 10,
      priceSelfPaced: 100,
      priceInstructorLed: 200,
    }).returning();

    console.log('✅ Created program:', program.title);
    console.log('   ID:', program.id);

    const [course] = await db.insert(courses).values({
      programId: program.id,
      title: 'Cascade Test Course 158',
      description: 'Test course for cascade delete',
      order: 1,
    }).returning();

    console.log('✅ Created course:', course.title);
    console.log('   ID:', course.id);

    const [lesson] = await db.insert(lessons).values({
      courseId: course.id,
      title: 'Cascade Test Lesson 158',
      content: 'Test lesson content for cascade delete',
      order: 1,
    }).returning();

    console.log('✅ Created lesson:', lesson.title);
    console.log('   ID:', lesson.id);

    testRecord = {
      programId: program.id,
      courseId: course.id,
      lessonId: lesson.id,
    };

    console.log('\nSTEP 2: Verifying records exist in database...');

    // Verify program exists
    const [checkProgram] = await db.select().from(programs).where(eq(programs.id, program.id)).limit(1);
    if (!checkProgram) throw new Error('Program not found after creation');
    console.log('✅ Program exists');

    // Verify course exists
    const [checkCourse] = await db.select().from(courses).where(eq(courses.id, course.id)).limit(1);
    if (!checkCourse) throw new Error('Course not found after creation');
    console.log('✅ Course exists');

    // Verify lesson exists
    const [checkLesson] = await db.select().from(lessons).where(eq(lessons.id, lesson.id)).limit(1);
    if (!checkLesson) throw new Error('Lesson not found after creation');
    console.log('✅ Lesson exists');

    console.log('\nSTEP 3: Deleting program...');

    // Delete the program
    await db.delete(programs).where(eq(programs.id, program.id));
    console.log('✅ Program deleted');

    console.log('\nSTEP 4: Verifying cascade delete...');

    // Check if program is deleted
    const [deletedProgram] = await db.select().from(programs).where(eq(programs.id, program.id)).limit(1);
    if (deletedProgram) {
      throw new Error('REGRESSION: Program still exists after deletion!');
    }
    console.log('✅ Program deleted successfully');

    // Check if course is deleted (should cascade)
    const [deletedCourse] = await db.select().from(courses).where(eq(courses.id, course.id)).limit(1);
    if (deletedCourse) {
      throw new Error('REGRESSION: Course still exists after program deletion! Cascade not working!');
    }
    console.log('✅ Course cascaded successfully');

    // Check if lesson is deleted (should cascade through course)
    const [deletedLesson] = await db.select().from(lessons).where(eq(lessons.id, lesson.id)).limit(1);
    if (deletedLesson) {
      throw new Error('REGRESSION: Lesson still exists after program deletion! Cascade not working!');
    }
    console.log('✅ Lesson cascaded successfully');

    console.log('\n================================================================================');
    console.log('RESULT: ✅ PASSING - NO REGRESSION DETECTED');
    console.log('================================================================================');
    console.log('\nFeature #158 is working correctly:');
    console.log('1. ✅ Program deletion works');
    console.log('2. ✅ Courses cascade delete when program is deleted');
    console.log('3. ✅ Lessons cascade delete when courses are deleted');
    console.log('\nForeign key constraints are properly configured with ON DELETE CASCADE');

    return true;

  } catch (error) {
    console.log('\n================================================================================');
    console.log('RESULT: ❌ FAILING - REGRESSION DETECTED!');
    console.log('================================================================================');
    console.error('\nError:', error);

    // Cleanup test data if something went wrong
    if (testRecord) {
      console.log('\nCleaning up test data...');
      try {
        await db.delete(lessons).where(eq(lessons.id, testRecord.lessonId));
        await db.delete(courses).where(eq(courses.id, testRecord.courseId));
        await db.delete(programs).where(eq(programs.id, testRecord.programId));
        console.log('✅ Cleanup complete');
      } catch (cleanupError) {
        console.error('⚠️  Cleanup failed:', cleanupError);
      }
    }

    return false;
  }
}

testCascadeDelete()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Test script failed:', error);
    process.exit(1);
  });
