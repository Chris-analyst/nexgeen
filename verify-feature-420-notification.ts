import { db } from './lib/db/drizzle';
import { notifications, users } from './lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';

async function verifyNotification() {
  console.log('Verifying Feature #420: Employer Interest Notification...\n');

  // Find admin user
  const adminUsers = await db
    .select()
    .from(users)
    .where(eq(users.role, 'admin'))
    .limit(1);

  if (adminUsers.length === 0) {
    console.error('❌ No admin user found');
    process.exit(1);
  }

  const admin = adminUsers[0];
  console.log(`✓ Found admin user: ${admin.email}`);

  // Get recent notifications for admin
  const recentNotifications = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, admin.id))
    .orderBy(desc(notifications.createdAt))
    .limit(5);

  console.log(`\n✓ Found ${recentNotifications.length} recent notifications for admin\n`);

  // Check for candidate_interest notification
  const candidateInterestNotification = recentNotifications.find(n => n.type === 'candidate_interest');

  if (candidateInterestNotification) {
    console.log('✅ SUCCESS: Found candidate_interest notification!');
    console.log('\nNotification Details:');
    console.log('  Type:', candidateInterestNotification.type);
    console.log('  Title:', candidateInterestNotification.title);
    console.log('  Message:', candidateInterestNotification.message);
    console.log('  Is Read:', candidateInterestNotification.isRead);
    console.log('  Created At:', candidateInterestNotification.createdAt);
    console.log('  Related Entity Type:', candidateInterestNotification.relatedEntityType);
    console.log('  Related Entity ID:', candidateInterestNotification.relatedEntityId);

    // Check if message contains expected content
    if (candidateInterestNotification.message.includes('Feature 420 Test Employer')) {
      console.log('\n✅ Notification contains expected employer details');
    } else {
      console.log('\n❌ Notification does not contain expected employer details');
    }
  } else {
    console.log('❌ FAILURE: No candidate_interest notification found');
    console.log('\nRecent notification types:');
    recentNotifications.forEach(n => {
      console.log(`  - ${n.type}: ${n.title}`);
    });
  }

  process.exit(0);
}

verifyNotification().catch(console.error);
