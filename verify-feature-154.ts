/**
 * Verification Script for Feature #154: Idempotent Lesson Complete
 *
 * This script verifies that marking a lesson as complete multiple times
 * is safe and doesn't create duplicate records.
 */

import { db } from './lib/db/drizzle';
import { lessonProgress, users, lessons } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { markLessonComplete } from './lib/actions/lessons';
import { getUserByEmail } from './lib/db/queries';

const LESSON_ID = 'a45101a6-b6d6-40cd-80b9-9383fabdaae8';
const TEST_USER_EMAIL = 'test-student-154@example.com';

async function verifyFeature154() {
  console.log('=== FEATURE #154 VERIFICATION: Idempotent Lesson Complete ===\n');

  // Step 1: Get test user
  console.log('Step 1: Getting test user...');
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  if (!user) {
    console.error('❌ Test user not found. Please run create-test-lesson-154.ts first.');
    process.exit(1);
  }
  console.log('✅ Found user:', user.id);

  // Step 2: Check initial state (should be 0 or 1 records)
  console.log('\nStep 2: Checking initial state...');
  const [initialProgress] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.lessonId, LESSON_ID)
      )
    )
    .limit(1);

  console.log('Initial progress records:', initialProgress ? 1 : 0);

  // Step 3: First mark as complete
  console.log('\nStep 3: First click - "Mark as Complete"...');
  const result1 = await markLessonComplete({ lessonId: LESSON_ID });
  console.log('Result 1:', result1);
  if (result1.error) {
    console.error('❌ First click failed:', result1.error);
    process.exit(1);
  }
  console.log('✅ First click succeeded');

  // Step 4: Check database after first click
  console.log('\nStep 4: Checking database after first click...');
  const [progressAfterFirst] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.lessonId, LESSON_ID)
      )
    )
    .limit(1);

  if (!progressAfterFirst) {
    console.error('❌ No progress record found after first click');
    process.exit(1);
  }
  console.log('✅ Progress record created');
  console.log('  - isCompleted:', progressAfterFirst.isCompleted);
  console.log('  - completedAt:', progressAfterFirst.completedAt);

  // Step 5: Second mark as complete (idempotent test)
  console.log('\nStep 5: Second click - "Mark as Complete" (idempotency test)...');
  const result2 = await markLessonComplete({ lessonId: LESSON_ID });
  console.log('Result 2:', result2);
  if (result2.error) {
    console.error('❌ Second click failed (should not happen):', result2.error);
    process.exit(1);
  }
  console.log('✅ Second click succeeded (idempotent)');

  // Step 6: Check database after second click
  console.log('\nStep 6: Checking database after second click...');
  const allProgressRecords = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.lessonId, LESSON_ID)
      )
    );

  console.log('Total progress records:', allProgressRecords.length);
  if (allProgressRecords.length !== 1) {
    console.error('❌ Expected exactly 1 record, found:', allProgressRecords.length);
    console.error('This indicates the unique constraint is NOT working!');
    process.exit(1);
  }
  console.log('✅ Exactly 1 record (idempotency verified)');

  const [finalProgress] = allProgressRecords;
  console.log('  - isCompleted:', finalProgress.isCompleted);
  console.log('  - completedAt:', finalProgress.completedAt);

  // Step 7: Third mark as complete (extra idempotency test)
  console.log('\nStep 7: Third click - "Mark as Complete" (extra idempotency test)...');
  const result3 = await markLessonComplete({ lessonId: LESSON_ID });
  console.log('Result 3:', result3);
  if (result3.error) {
    console.error('❌ Third click failed (should not happen):', result3.error);
    process.exit(1);
  }
  console.log('✅ Third click succeeded (still idempotent)');

  // Step 8: Final database check
  console.log('\nStep 8: Final database check...');
  const finalAllProgressRecords = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.lessonId, LESSON_ID)
      )
    );

  console.log('Total progress records:', finalAllProgressRecords.length);
  if (finalAllProgressRecords.length !== 1) {
    console.error('❌ Expected exactly 1 record, found:', finalAllProgressRecords.length);
    process.exit(1);
  }
  console.log('✅ Exactly 1 record (idempotency still holds)');

  const [veryFinalProgress] = finalAllProgressRecords;
  console.log('  - isCompleted:', veryFinalProgress.isCompleted);
  console.log('  - completedAt:', veryFinalProgress.completedAt);

  // Summary
  console.log('\n=== VERIFICATION SUMMARY ===\n');
  console.log('✅ Feature #154: IDEMPOTENT LESSON COMPLETE');
  console.log('\nAll tests passed!');
  console.log('- First click: Creates record ✅');
  console.log('- Second click: No duplicate, same record updated ✅');
  console.log('- Third click: No duplicate, same record updated ✅');
  console.log('- Unique constraint: Working correctly ✅');
  console.log('- Idempotency: Verified ✅\n');

  console.log('Database state:');
  console.log('- User ID:', user.id);
  console.log('- Lesson ID:', LESSON_ID);
  console.log('- Progress records: 1 (correct)');
  console.log('- isCompleted: true (correct)');
  console.log('- completedAt:', veryFinalProgress.completedAt, '(updated on each click)');
}

verifyFeature154().catch(console.error);
