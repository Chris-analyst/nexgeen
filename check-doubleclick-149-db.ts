import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkDoubleClickPrevention() {
  console.log('========================================');
  console.log('Feature #149: Double-click Prevention Test');
  console.log('========================================\n');

  const testEmail = 'test-doubleclick-149-1769386370341@example.com';

  console.log(`Checking for users with email: ${testEmail}\n`);

  // Find all users with this email
  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail));

  console.log(`Found ${foundUsers.length} user(s) with this email\n`);

  if (foundUsers.length === 0) {
    console.log('❌ FAILED: No user found (registration may have failed)');
    return { success: false, count: 0 };
  } else if (foundUsers.length === 1) {
    console.log('✅ SUCCESS: Exactly ONE user created (double-click prevention working!)');
    const user = foundUsers[0];
    console.log('\nUser Details:');
    console.log(`  ID: ${user.id}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Created At: ${user.createdAt}`);
    return { success: true, count: 1, user };
  } else {
    console.log('❌ REGRESSION DETECTED: Multiple users created!');
    console.log(`   Found ${foundUsers.length} users - should be only 1`);
    console.log('\nAll users with this email:');
    foundUsers.forEach((user, index) => {
      console.log(`\n  User #${index + 1}:`);
      console.log(`    ID: ${user.id}`);
      console.log(`    Name: ${user.name}`);
      console.log(`    Created At: ${user.createdAt}`);
    });
    return { success: false, count: foundUsers.length, users: foundUsers };
  }
}

checkDoubleClickPrevention()
  .then((result) => {
    console.log('\n========================================');
    console.log('Test Complete');
    console.log(`Result: ${result.success ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`User Count: ${result.count}`);
    console.log('========================================');
    process.exit(result.success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Error checking database:', error);
    process.exit(1);
  });
