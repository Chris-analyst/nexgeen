import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { desc } from 'drizzle-orm';

async function verifyUserCreated() {
  try {
    // Find the most recently created user
    const recentUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(5);

    console.log('\n✅ Most recent users (newest first):');
    recentUsers.forEach((user, idx) => {
      console.log(`\n${idx + 1}. Email: ${user.email}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Email Verified: ${user.emailVerified}`);
      console.log(`   2FA Enabled: ${user.twoFactorEnabled}`);
      console.log(`   Created: ${user.createdAt}`);
    });

    const testUser = recentUsers.find(u => u.email.includes('1769436711012'));
    if (testUser) {
      console.log('\n✅ SUCCESS: Test user from this session found!');
      console.log(`User ID: ${testUser.id}`);
      console.log(`Email: ${testUser.email}`);
      console.log(`Name: ${testUser.name}`);
      console.log(`Role: ${testUser.role}`);
    } else {
      console.log('\n⚠️  Test user not in top 5, checking all users...');
      const allUsers = await db.select().from(users);
      const found = allUsers.find(u => u.email.includes('1769436711012'));
      if (found) {
        console.log('\n✅ Found user in full database scan');
        console.log(`User ID: ${found.id}`);
        console.log(`Email: ${found.email}`);
      }
    }

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

verifyUserCreated();
