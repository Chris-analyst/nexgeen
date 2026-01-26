import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findAnyUser() {
  // Get any user to test with
  const allUsers = await db.query.users.findMany({
    limit: 5
  });

  if (allUsers.length === 0) {
    console.log('❌ No users found in database');
    console.log('Please register at: http://localhost:3000/sign-up');
    return;
  }

  console.log('✅ Found users:');
  allUsers.forEach(user => {
    console.log(`- ${user.name || 'No name'} (${user.email}) - Role: ${user.role}`);
  });

  console.log('\n📝 You can login with any of these emails at: http://localhost:3000/sign-in');
  console.log('Then navigate to: http://localhost:3000/profile/edit');
}

findAnyUser().catch(console.error);
