/**
 * Test script for Feature #122: Draft lesson content persists (auto-save)
 *
 * This script creates test data for the auto-save functionality:
 * 1. Creates a test program
 * 2. Creates a test course
 * 3. Creates a test lesson
 * 4. Prints the lesson ID for manual testing
 */

import { db } from '../lib/db/drizzle';
import { programs, courses, lessons } from '../lib/db/schema';

async function createTestData() {
  console.log('Creating test data for Feature #122...\n');

  try {
    // Create test program
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: 'TEST_122 Auto-Save Program',
        description: 'Test program for auto-save functionality',
        selfPacedPrice: '99',
        instructorLedPrice: '199',
        type: 'self_paced',
        isPublished: true,
      })
      .returning();

    console.log('✅ Created program:', newProgram.id);

    // Create test course
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId: newProgram.id,
        title: 'TEST_122 Auto-Save Course',
        description: 'Test course for auto-save functionality',
        durationMinutes: 120,
        orderIndex: 0,
      })
      .returning();

    console.log('✅ Created course:', newCourse.id);

    // Create test lesson
    const [newLesson] = await db
      .insert(lessons)
      .values({
        courseId: newCourse.id,
        title: 'TEST_122 Auto-Save Lesson',
        content: 'This is initial content. Edit this to test auto-save.',
        durationMinutes: 15,
        orderIndex: 0,
      })
      .returning();

    console.log('✅ Created lesson:', newLesson.id);
    console.log('\n📝 Test URLs:');
    console.log(`   Edit Lesson: http://localhost:3000/admin/lessons/${newLesson.id}/edit`);
    console.log(`   Curriculum Builder: http://localhost:3000/admin/programs/${newProgram.id}/curriculum/builder`);
    console.log('\n📋 Test Steps:');
    console.log('   1. Navigate to the edit page');
    console.log('   2. Enter title and content');
    console.log('   3. Wait 30 seconds (watch for auto-save)');
    console.log('   4. Refresh the page');
    console.log('   5. Verify content still present');
    console.log('   6. Continue editing');
    console.log('   7. Wait another 30 seconds');
    console.log('   8. Navigate away');
    console.log('   9. Return to lesson edit');
    console.log('   10. Verify all changes preserved');
    console.log('\n🔍 Database Queries:');
    console.log(`   SELECT * FROM lessons WHERE id = '${newLesson.id}'`);
    console.log('   Check: draft_content, draft_title, draft_updated_at columns\n');

    return { programId: newProgram.id, courseId: newCourse.id, lessonId: newLesson.id };
  } catch (error) {
    console.error('❌ Error creating test data:', error);
    throw error;
  }
}

createTestData()
  .then((data) => {
    console.log('✅ Test data created successfully!');
    console.log('\nLesson ID for testing:', data.lessonId);
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  });
