/**
 * Direct database verification for Feature #154
 */

import { db } from './lib/db/drizzle';
import { lessonProgress, users } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const LESSON_ID = 'a45101a6-b6d6-40cd-80b9-9383fabdaae8';
const TEST_USER_EMAIL = 'test-student-154@example.com';

async function checkDatabaseState() {
  console.log('=== Checking Database State for Feature #154 ===\n');

  // Get test user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  if (!user) {
    console.error('❌ Test user not found');
    return;
  }

  console.log('✅ Found user:', user.id);

  // Check progress records
  const progressRecords = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.lessonId, LESSON_ID)
      )
    );

  console.log('\nProgress records for this user+lesson pair:', progressRecords.length);

  if (progressRecords.length === 0) {
    console.log('ℹ️ No progress records found (expected - lesson not marked complete yet)');
    console.log('\nTo test idempotency via browser:');
    console.log('1. Sign in as test-student-154@example.com / password123');
    console.log('2. Navigate to: http://localhost:3000/lessons/' + LESSON_ID);
    console.log('3. Click "Mark as Complete" multiple times');
    console.log('4. Run this script again to verify only 1 record exists');
  } else if (progressRecords.length === 1) {
    console.log('✅ Exactly 1 record (idempotency working correctly!)');
    console.log('\nRecord details:');
    console.log('- isCompleted:', progressRecords[0].isCompleted);
    console.log('- completedAt:', progressRecords[0].completedAt);
  } else {
    console.log('❌ Multiple records found! Idempotency may be broken.');
    console.log('Records:', progressRecords);
  }
}

checkDatabaseState().catch(console.error);
