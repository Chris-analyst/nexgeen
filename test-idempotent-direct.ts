/**
 * Direct test for Feature #154: Idempotent lesson complete
 *
 * Tests the markLessonComplete Server Action directly to verify idempotency
 * without going through the UI (which has RSC serialization issues with lessons table)
 */

import { markLessonComplete } from './lib/actions/lessons';
import { db } from './lib/db/drizzle';
import { lessonProgress, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_LESSON_ID = 'a7a16836-a0ad-4139-8edf-9cb0e9a2fe14';
const TEST_USER_EMAIL = 'feature154-test@example.com';

async function getUser() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  return user;
}

async function clearProgress(userId: string, lessonId: string) {
  await db
    .delete(lessonProgress)
    .where(eq(lessonProgress.userId, userId));

  console.log('✅ Cleared existing progress\n');
}

async function checkDatabaseState(userId: string, lessonId: string) {
  const allProgress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));

  const specificProgress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId));

  console.log('📊 Database State:');
  console.log(`  Total progress records for user: ${allProgress.length}`);
  console.log(`  Progress records for this lesson: ${specificProgress.length}`);

  if (specificProgress.length === 1) {
    const progress = specificProgress[0];
    console.log('\n  Record Details:');
    console.log(`    ID: ${progress.id}`);
    console.log(`    is_completed: ${progress.isCompleted}`);
    console.log(`    completed_at: ${progress.completedAt}`);
  }

  return specificProgress;
}

async function testIdempotency() {
  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║         FEATURE #154: IDEMPOTENT LESSON COMPLETE TEST          ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  const user = await getUser();
  if (!user) {
    console.error('❌ Test user not found');
    return;
  }

  console.log(`✅ Test user found: ${user.id}`);
  console.log(`✅ Test lesson: ${TEST_LESSON_ID}\n`);

  // Clear any existing progress
  await clearProgress(user.id, TEST_LESSON_ID);

  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║                    TEST 1: FIRST COMPLETION                    ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  console.log('📝 Calling markLessonComplete (1st time)...');
  const result1 = await markLessonComplete({ lessonId: TEST_LESSON_ID });

  if (result1.error) {
    console.error('❌ First completion failed:', result1.error);
    return;
  }

  console.log('✅ First completion result:', result1.success);
  if (result1.idempotent) console.log('   ℹ️  Marked as idempotent');
  if (result1.alreadyCompleted) console.log('   ℹ️  Was already completed');

  const progressAfter1 = await checkDatabaseState(user.id, TEST_LESSON_ID);

  if (progressAfter1.length !== 1) {
    console.error('\n❌ TEST 1 FAILED: Expected 1 record, got', progressAfter1.length);
    return;
  }

  if (!progressAfter1[0].isCompleted) {
    console.error('\n❌ TEST 1 FAILED: is_completed should be true');
    return;
  }

  console.log('\n✅ TEST 1 PASSED: Single record created with is_completed=true');

  console.log('\n╔═══════════════════════════════════════════════════════════════╗');
  console.log('║                   TEST 2: SECOND COMPLETION                    ║');
  console.log('║                   (Should be idempotent)                       ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  console.log('📝 Calling markLessonComplete (2nd time)...');
  const result2 = await markLessonComplete({ lessonId: TEST_LESSON_ID });

  if (result2.error) {
    console.error('❌ Second completion failed:', result2.error);
    return;
  }

  console.log('✅ Second completion result:', result2.success);
  if (result2.idempotent) console.log('   ℹ️  Marked as idempotent');
  if (result2.alreadyCompleted) console.log('   ℹ️  Was already completed');

  const progressAfter2 = await checkDatabaseState(user.id, TEST_LESSON_ID);

  if (progressAfter2.length !== 1) {
    console.error('\n❌ TEST 2 FAILED: Expected 1 record (no duplicate), got', progressAfter2.length);
    progressAfter2.forEach((p, i) => {
      console.error(`   Record ${i + 1}: id=${p.id}, isCompleted=${p.isCompleted}`);
    });
    return;
  }

  if (!progressAfter2[0].isCompleted) {
    console.error('\n❌ TEST 2 FAILED: is_completed should still be true');
    return;
  }

  console.log('\n✅ TEST 2 PASSED: No duplicate created, still is_completed=true');

  console.log('\n╔═══════════════════════════════════════════════════════════════╗');
  console.log('║                   TEST 3: THIRD COMPLETION                     ║');
  console.log('║                   (Verify still idempotent)                    ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  console.log('📝 Calling markLessonComplete (3rd time)...');
  const result3 = await markLessonComplete({ lessonId: TEST_LESSON_ID });

  if (result3.error) {
    console.error('❌ Third completion failed:', result3.error);
    return;
  }

  console.log('✅ Third completion result:', result3.success);
  if (result3.idempotent) console.log('   ℹ️  Marked as idempotent');
  if (result3.alreadyCompleted) console.log('   ℹ️  Was already completed');

  const progressAfter3 = await checkDatabaseState(user.id, TEST_LESSON_ID);

  if (progressAfter3.length !== 1) {
    console.error('\n❌ TEST 3 FAILED: Expected 1 record (no duplicate), got', progressAfter3.length);
    return;
  }

  if (!progressAfter3[0].isCompleted) {
    console.error('\n❌ TEST 3 FAILED: is_completed should still be true');
    return;
  }

  console.log('\n✅ TEST 3 PASSED: Still idempotent, no duplicates');

  console.log('\n╔═══════════════════════════════════════════════════════════════╗');
  console.log('║                   ALL TESTS PASSED ✅                          ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  console.log('Summary:');
  console.log('  ✅ First completion: Created 1 record with is_completed=true');
  console.log('  ✅ Second completion: No duplicate, is_completed still true');
  console.log('  ✅ Third completion: Still idempotent, no duplicates');
  console.log('\nConclusion: Feature #154 - Idempotent lesson complete is WORKING ✅\n');
}

testIdempotency().catch(console.error);
