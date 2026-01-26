import { db } from './lib/db/drizzle';
import { activityLogs, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Create test activity logs with specific timestamps for feature #226 testing
 */

async function createActivityLogs226() {
  try {
    const email = 'test226@example.com';

    // Get the test user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (!user) {
      console.error('❌ Test user not found');
      process.exit(1);
    }

    // Delete existing activity logs for this user
    await db
      .delete(activityLogs)
      .where(eq(activityLogs.userId, user.id));

    // Create activity logs with different timestamps
    const now = new Date();

    // 1. Recent activity (5 minutes ago)
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    await db.insert(activityLogs).values({
      userId: user.id,
      action: 'SIGN_IN',
      entityType: 'user',
      entityId: user.id,
      createdAt: fiveMinutesAgo,
    });

    // 2. Activity 2 hours ago
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    await db.insert(activityLogs).values({
      userId: user.id,
      action: 'UPDATE_ACCOUNT',
      entityType: 'user',
      entityId: user.id,
      createdAt: twoHoursAgo,
    });

    // 3. Activity yesterday
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    await db.insert(activityLogs).values({
      userId: user.id,
      action: 'SIGN_OUT',
      entityType: 'user',
      entityId: user.id,
      createdAt: yesterday,
    });

    // 4. Activity 3 days ago
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    await db.insert(activityLogs).values({
      userId: user.id,
      action: 'SIGN_IN',
      entityType: 'user',
      entityId: user.id,
      createdAt: threeDaysAgo,
    });

    // 5. Activity 2 weeks ago (should show formatted date instead of relative)
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    await db.insert(activityLogs).values({
      userId: user.id,
      action: 'SIGN_UP',
      entityType: 'user',
      entityId: user.id,
      createdAt: twoWeeksAgo,
    });

    console.log('✅ Created test activity logs with specific timestamps');
    console.log('');
    console.log('Expected displays on Activity page:');
    console.log('  1. "just now" or "5 minutes ago"');
    console.log('  2. "2 hours ago"');
    console.log('  3. "1 day ago"');
    console.log('  4. "3 days ago"');
    console.log('  5. Formatted date (e.g., "Jan 12, 2025") - older than 1 week');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating activity logs:', error);
    process.exit(1);
  }
}

createActivityLogs226();
