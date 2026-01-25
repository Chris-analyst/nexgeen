import { db } from './lib/db/drizzle';
import { users, activityLogs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUser() {
  const [user] = await db.select().from(users).where(eq(users.email, 'testloginuser12345@example.com'));
  console.log('User found:', user ? 'YES' : 'NO');
  if (user) {
    console.log('User ID:', user.id);
    console.log('User Name:', user.name);
    console.log('User Email:', user.email);
    console.log('User Role:', user.role);
    console.log('Password Hash present:', user.passwordHash ? 'YES' : 'NO');
  }

  const logs = await db.select().from(activityLogs).where(eq(activityLogs.userId, user.id));
  console.log('\nActivity logs found:', logs.length);
  if (logs.length > 0) {
    console.log('Recent activities:');
    logs.forEach(log => {
      console.log(`  - ${log.action} at ${log.createdAt}`);
    });
  }

  process.exit(0);
}

checkUser().catch(console.error);
