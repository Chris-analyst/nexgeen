import { db } from './lib/db/drizzle';
import { notifications, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestNotifications() {
  console.log('Creating test notifications for Feature #412...');

  // Find our test admin user
  const adminUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature412@test.com'))
    .limit(1);

  if (adminUsers.length === 0) {
    console.error('Test admin user not found. Please run create-test-admin-412.ts first.');
    process.exit(1);
  }

  const adminUser = adminUsers[0];
  console.log(`Using admin user: ${adminUser.email} (${adminUser.id})`);

  // Create test notifications
  const testNotifications = [
    {
      userId: adminUser.id,
      type: 'job_application',
      title: 'New Job Application',
      message: 'John Doe applied for Senior Full Stack Developer position',
      relatedEntityType: 'job_application',
      relatedEntityId: null,
      isRead: false,
    },
    {
      userId: adminUser.id,
      type: 'new_enrollment',
      title: 'New Enrollment',
      message: 'Alice Smith enrolled in CAD Design Program',
      relatedEntityType: 'enrollment',
      relatedEntityId: null,
      isRead: false,
    },
    {
      userId: adminUser.id,
      type: 'consultation_booking',
      title: 'Consultation Booked',
      message: 'Bob Wilson booked a consultation for tomorrow',
      relatedEntityType: 'consultation',
      relatedEntityId: null,
      isRead: true,
    },
    {
      userId: adminUser.id,
      type: 'new_user',
      title: 'New User Registered',
      message: 'Emma Davis created a new account',
      relatedEntityType: 'user',
      relatedEntityId: null,
      isRead: false,
    },
    {
      userId: adminUser.id,
      type: 'refund_request',
      title: 'Refund Request',
      message: 'Charlie Brown requested a refund for CAD Basics',
      relatedEntityType: 'refund',
      relatedEntityId: null,
      isRead: false,
    },
  ];

  console.log('Creating notifications...');
  for (const notification of testNotifications) {
    await db.insert(notifications).values(notification);
    console.log(`✓ Created: ${notification.title}`);
  }

  console.log('\nTest notifications created successfully!');
  console.log(`Total unread: ${testNotifications.filter(n => !n.isRead).length}`);
}

createTestNotifications()
  .then(() => {
    console.log('\nDone!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
