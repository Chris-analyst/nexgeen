import { db } from './lib/db/drizzle';
import { notifications, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createNewNotification() {
  const adminUsers = await db.select().from(users).where(eq(users.email, 'feature412@test.com')).limit(1);
  if (adminUsers.length > 0) {
    await db.insert(notifications).values({
      userId: adminUsers[0].id,
      type: 'job_application',
      title: 'NEW Test Notification',
      message: 'This is a new notification to test polling',
      relatedEntityType: 'job_application',
      relatedEntityId: null,
      isRead: false,
    });
    console.log('✓ Created new notification for polling test');
  }
}
createNewNotification().then(() => process.exit(0));
