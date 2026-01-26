import { db } from './lib/db/drizzle.ts';
import { lessonProgress, lessons, users } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';

async function testConcurrentCompletion() {
  const lessonId = '56be8ad0-c054-460b-b964-19e7fa1e75c8';

  // Get current user (testuser236@example.com)
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'testuser236@example.com'))
    .limit(1);

  if (!user) {
    console.error('❌ Test user not found');
    return;
  }

  console.log('✅ Found user:', user.email);
  console.log('📚 Lesson ID:', lessonId);

  // Check current progress
  const [existingProgress] = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId))
    .limit(1);

  if (existingProgress) {
    console.log('📊 Current progress found, deleting for test...');
    await db
      .delete(lessonProgress)
      .where(eq(lessonProgress.lessonId, lessonId));
    console.log('✅ Progress reset for testing');
  }

  // Now test concurrent completion by simulating two simultaneous requests
  console.log('\n🔄 Testing concurrent completion requests...');

  const makeCompletionRequest = async (requestId) => {
    try {
      const result = await fetch('http://localhost:3000/api/lessons/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': await getAuthCookie(user.email, 'password123')
        },
        body: JSON.stringify({ lessonId })
      });

      const data = await result.json();
      console.log(`✅ Request ${requestId}:`, data.success || data.error);
      return { requestId, success: result.ok, data };
    } catch (error) {
      console.log(`❌ Request ${requestId} failed:`, error.message);
      return { requestId, success: false, error: error.message };
    }
  };

  // Send 3 concurrent requests simultaneously
  const results = await Promise.all([
    makeCompletionRequest('A'),
    makeCompletionRequest('B'),
    makeCompletionRequest('C')
  ]);

  // Wait for all requests to complete
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Check final database state
  const [finalProgress] = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId))
    .limit(1);

  console.log('\n📊 Final Database State:');
  if (finalProgress) {
    console.log('✅ Progress record exists');
    console.log('   - Is Completed:', finalProgress.isCompleted);
    console.log('   - Completed At:', finalProgress.completedAt);
  } else {
    console.log('❌ No progress record found');
  }

  // Count total records (should be exactly 1)
  const allProgress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId));

  console.log('\n🎯 Test Results:');
  console.log(`   - Concurrent requests sent: 3`);
  console.log(`   - Records in database: ${allProgress.length}`);
  console.log(`   - Expected: 1`);

  if (allProgress.length === 1) {
    console.log('\n✅✅✅ PASS: Unique constraint working correctly!');
    console.log('✅ No race condition - only ONE record created despite concurrent requests');
  } else {
    console.log('\n❌❌❌ FAIL: Multiple records created!');
    console.log('❌ Race condition detected - unique constraint not working');
  }

  // Check for errors in responses
  const hasErrors = results.some(r => !r.success && r.error?.includes('unique'));
  if (hasErrors) {
    console.log('✅ Unique constraint violations handled correctly (idempotent)');
  }

  await db.dispose();
}

// Helper to get auth cookie (simplified)
async function getAuthCookie(email, password) {
  const response = await fetch('http://localhost:3000/api/auth/signin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    throw new Error('Authentication failed');
  }

  const setCookie = response.headers.get('set-cookie');
  return setCookie || '';
}

testConcurrentCompletion().catch(console.error);
