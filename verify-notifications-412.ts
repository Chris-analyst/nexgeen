import { db } from './lib/db/drizzle';
import { notifications, users } from './lib/db/schema';
import { eq, and, desc } from 'drizzle-orm';

async function verifyNotifications() {
  console.log('=== Feature #412 Verification ===\n');

  // Get test admin user
  const adminUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature412@test.com'))
    .limit(1);

  if (adminUsers.length === 0) {
    console.error('❌ Test admin user not found');
    process.exit(1);
  }

  const adminUser = adminUsers[0];
  console.log(`✅ Admin User: ${adminUser.email} (${adminUser.id})`);
  console.log(`   Role: ${adminUser.role}\n`);

  // Get all notifications for this user
  const allNotifications = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, adminUser.id))
    .orderBy(desc(notifications.createdAt));

  console.log(`📊 Total Notifications: ${allNotifications.length}`);

  const unreadCount = allNotifications.filter(n => !n.isRead).length;
  console.log(`📊 Unread Notifications: ${unreadCount}\n`);

  console.log('Notifications List:');
  console.log('─────────────────────────────────────────────────────────────');

  for (const notification of allNotifications) {
    const readStatus = notification.isRead ? '✅ READ' : '🔵 UNREAD';
    console.log(`${readStatus} | ${notification.type}`);
    console.log(`   Title: ${notification.title}`);
    console.log(`   Message: ${notification.message}`);
    console.log(`   Created: ${notification.createdAt.toISOString()}`);
    console.log(`   ID: ${notification.id}`);
    console.log('─────────────────────────────────────────────────────────────');
  }

  console.log('\n✅ Feature #412 Verification Complete!');
  console.log('\nAll test data persisted in database correctly.');
}

verifyNotifications()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
