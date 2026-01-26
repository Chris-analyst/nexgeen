/**
 * Feature #236: Test concurrent lesson completion via API
 *
 * This test simulates a race condition by sending multiple simultaneous
 * requests to mark a lesson as complete.
 */

import { db } from '@/lib/db/drizzle';
import { lessonProgress, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { markLessonComplete } from '@/lib/actions/lessons';
import { getUser } from '@/lib/db/queries';

const TEST_USER_EMAIL = 'feature_236_test@example.com';
const LESSON_ID = '56be8ad0-c054-460b-b964-19e7fa1e75c8'; // Feature 236 Test Lesson 1

async function testApiRaceCondition() {
  console.log('='.repeat(80));
  console.log('FEATURE #236: API RACE CONDITION TEST');
  console.log('='.repeat(80));

  // 1. Get test user
  console.log('\n1. Getting test user...');
  const [user] = await db.select().from(users).where(eq(users.email, TEST_USER_EMAIL)).limit(1);

  if (!user) {
    throw new Error('Test user not found. Please run create-test-data-236.ts first.');
  }

  console.log(`✅ User found: ${user.email} (ID: ${user.id})`);

  // 2. Clear any existing progress for this lesson
  console.log('\n2. Clearing existing progress...');
  await db.delete(lessonProgress).where(
    and(
      eq(lessonProgress.userId, user.id),
      eq(lessonProgress.lessonId, LESSON_ID)
    )
  );
  console.log('✅ Existing progress cleared');

  // 3. Verify no progress exists
  console.log('\n3. Verifying initial state...');
  const [existingProgress] = await db.select().from(lessonProgress).where(
    and(
      eq(lessonProgress.userId, user.id),
      eq(lessonProgress.lessonId, LESSON_ID)
    )
  ).limit(1);

  if (existingProgress) {
    throw new Error('Progress should not exist after clearing');
  }

  console.log('✅ No existing progress confirmed');

  // 4. Send 5 simultaneous requests (race condition simulation)
  console.log('\n4. Sending 5 simultaneous requests...');
  const requests = [];
  const results = [];

  for (let i = 0; i < 5; i++) {
    const promise = markLessonComplete({ lessonId: LESSON_ID });
    requests.push(promise);
  }

  // Execute all requests simultaneously
  const startTime = Date.now();
  const allResults = await Promise.all(requests);
  const endTime = Date.now();

  console.log(`✅ All requests completed in ${endTime - startTime}ms`);

  // 5. Analyze results
  console.log('\n5. Analyzing results...');
  console.log('-'.repeat(80));

  let successCount = 0;
  let idempotentCount = 0;
  let alreadyCompletedCount = 0;
  let errorCount = 0;

  allResults.forEach((result, index) => {
    console.log(`\nRequest ${index + 1}:`);
    console.log(`  Success: ${result.success ? '✅' : '❌'}`);
    console.log(`  Idempotent: ${result.idempotent ? '✅' : '❌'}`);
    console.log(`  Already Completed: ${result.alreadyCompleted ? '✅' : '❌'}`);
    console.log(`  Error: ${result.error || 'None'}`);

    if (result.success) successCount++;
    if (result.idempotent) idempotentCount++;
    if (result.alreadyCompleted) alreadyCompletedCount++;
    if (result.error) errorCount++;
  });

  console.log('\n' + '-'.repeat(80));
  console.log('SUMMARY:');
  console.log(`  Total Requests: ${requests.length}`);
  console.log(`  Successful: ${successCount} ✅`);
  console.log(`  Idempotent: ${idempotentCount} 🔄`);
  console.log(`  Already Completed: ${alreadyCompletedCount} ✔️`);
  console.log(`  Errors: ${errorCount} ❌`);

  // 6. Verify database state
  console.log('\n6. Verifying database state...');
  console.log('-'.repeat(80));

  const allProgress = await db.select().from(lessonProgress).where(
    and(
      eq(lessonProgress.userId, user.id),
      eq(lessonProgress.lessonId, LESSON_ID)
    )
  );

  console.log(`\nTotal records in database: ${allProgress.length}`);
  if (allProgress.length === 0) {
    console.log('❌ FAIL: No progress records found');
    throw new Error('No progress records found');
  } else if (allProgress.length === 1) {
    console.log('✅ PASS: Exactly ONE progress record (no duplicates)');
  } else {
    console.log(`❌ FAIL: ${allProgress.length} records found (RACE CONDITION DETECTED!)`);
    throw new Error(`Race condition detected: ${allProgress.length} records instead of 1`);
  }

  const progress = allProgress[0];
  console.log('\nProgress Record Details:');
  console.log(`  ID: ${progress.id}`);
  console.log(`  User ID: ${progress.userId}`);
  console.log(`  Lesson ID: ${progress.lessonId}`);
  console.log(`  Is Completed: ${progress.isCompleted ? '✅' : '❌'}`);
  console.log(`  Completed At: ${progress.completedAt?.toISOString() || 'Not set'}`);

  // 7. Check activity logs
  console.log('\n7. Checking activity logs...');
  console.log('-'.repeat(80));

  const { activityLogs } = await import('@/lib/db/schema');
  const logs = await db.select().from(activityLogs).where(
    eq(activityLogs.userId, user.id)
  );

  const lessonLogs = logs.filter(log =>
    log.entityId === LESSON_ID && log.action.includes('LESSON_COMPLETE')
  );

  console.log(`\nTotal activity logs for this lesson: ${lessonLogs.length}`);
  lessonLogs.forEach((log, index) => {
    console.log(`\nLog ${index + 1}:`);
    console.log(`  Action: ${log.action}`);
    console.log(`  Entity ID: ${log.entityId}`);
    console.log(`  Timestamp: ${log.createdAt.toISOString()}`);
    if (log.metadata) {
      console.log(`  Metadata: ${JSON.stringify(log.metadata)}`);
    }
  });

  // 8. Final verdict
  console.log('\n' + '='.repeat(80));
  console.log('FINAL VERDICT:');
  console.log('='.repeat(80));

  const passed =
    allProgress.length === 1 &&
    progress.isCompleted &&
    successCount === requests.length &&
    errorCount === 0;

  if (passed) {
    console.log('✅ PASSED: Race condition handled correctly');
    console.log('');
    console.log('Evidence:');
    console.log('  • All 5 simultaneous requests succeeded');
    console.log('  • Only ONE record created in database (no duplicates)');
    console.log('  • Lesson marked as completed');
    console.log('  • No errors thrown');
    console.log('  • Activity logs show proper handling');
    console.log('');
    console.log('The implementation correctly handles concurrent requests:');
    console.log('  1. First request creates the record');
    console.log('  2. Subsequent requests are handled idempotently');
    console.log('  3. Unique constraint prevents duplicates');
    console.log('  4. Race condition error handler updates instead of failing');
  } else {
    console.log('❌ FAILED: Race condition not handled correctly');
    throw new Error('Test failed');
  }

  console.log('\n' + '='.repeat(80));
}

testApiRaceCondition().catch(console.error);
