import { db } from './lib/db/drizzle';
import { users, activityLogs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTestUser() {
  const testEmail = 'testloginuser12345@example.com';

  console.log('Checking for test user...');
  console.log('Email:', testEmail);

  const existingUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail))
    .limit(1);

  if (existingUsers.length > 0) {
    const user = existingUsers[0];
    console.log('\n✅ Test user found!');
    console.log('User ID:', user.id);
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Password Hash present:', user.passwordHash ? 'YES' : 'NO');

    // Check activity logs
    const logs = await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, user.id))
      .orderBy(activityLogs.timestamp);

    console.log('\nActivity logs found:', logs.length);
    logs.forEach(log => {
      console.log(`  - ${log.action} at ${log.timestamp}`);
    });

    process.exit(0);
  } else {
    console.log('\n❌ Test user not found!');
    console.log('Need to create test user before regression testing.');
    process.exit(1);
  }
}

checkTestUser().catch(console.error);
