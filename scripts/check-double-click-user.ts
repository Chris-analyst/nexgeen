import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUser() {
  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test_double_149_1737832800@example.com'));

  console.log('Users found:', foundUsers.length);
  if (foundUsers.length > 0) {
    foundUsers.forEach((u, i) => {
      console.log(`  User ${i+1}: ID=${u.id}, Name=${u.name}, Email=${u.email}`);
    });

    // Cleanup
    console.log('\nCleaning up test users...');
    for (const user of foundUsers) {
      await db.delete(users).where(eq(users.id, user.id));
      console.log('Deleted test user:', user.email);
    }
    console.log('✅ Cleanup complete');
  } else {
    console.log('⚠️  No users found with that email');
  }
}

checkUser().catch(console.error);
