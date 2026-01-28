import { db } from './lib/db/drizzle';
import { notifications, users } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function cleanupTestNotifications() {
  console.log('Cleaning up test notifications for Feature #412...');

  // Find an admin user
  const adminUsers = await db
    .select()
    .from(users)
    .where(eq(users.role, 'admin'))
    .limit(1);

  if (adminUsers.length === 0) {
    console.log('No admin users found.');
    process.exit(0);
  }

  const adminUser = adminUsers[0];

  // Delete test notifications (with specific titles)
  const testTitles = [
    'New Job Application',
    'New Enrollment',
    'Consultation Booked',
    'New User Registered',
    'Refund Request',
  ];

  let deletedCount = 0;
  for (const title of testTitles) {
    const result = await db
      .delete(notifications)
      .where(
        and(
          eq(notifications.userId, adminUser.id),
          eq(notifications.title, title)
        )
      );

    deletedCount++;
  }

  console.log(`✓ Deleted ${deletedCount} test notifications`);
  console.log('Cleanup complete!');
}

cleanupTestNotifications()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
