import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUserCount() {
  const testEmail = 'regression-149-20260125@example.com';

  const allUsers = await db.select()
    .from(users)
    .where(
      eq(users.email, testEmail)
    );

  console.log(`\n========================================`);
  console.log(`Feature #149 Database Check`);
  console.log(`========================================`);
  console.log(`Test Email: ${testEmail}`);
  console.log(`User Records Found: ${allUsers.length}`);
  console.log(``);

  if (allUsers.length === 1) {
    console.log(`✅ SUCCESS: Exactly ONE user record created`);
    console.log(`   Double-click prevention is WORKING!`);
    const user = allUsers[0];
    console.log(``);
    console.log(`User Details:`);
    console.log(`  - ID: ${user.id}`);
    console.log(`  - Name: ${user.name}`);
    console.log(`  - Email: ${user.email}`);
    console.log(`  - Role: ${user.role}`);
    console.log(`  - Created: ${user.createdAt}`);
  } else if (allUsers.length === 0) {
    console.log(`❌ FAILURE: No user records found`);
    console.log(`   Registration may have failed`);
  } else {
    console.log(`❌ FAILURE: MULTIPLE user records created (${allUsers.length})`);
    console.log(`   Double-click prevention is NOT working!`);
    console.log(``);
    console.log(`Duplicate Records:`);
    allUsers.forEach((user, idx) => {
      console.log(`  Record ${idx + 1}:`);
      console.log(`    - ID: ${user.id}`);
      console.log(`    - Created: ${user.createdAt}`);
    });
  }

  console.log(`========================================\n`);

  return allUsers.length;
}

checkUserCount()
  .then(count => {
    process.exit(count === 1 ? 0 : 1);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
