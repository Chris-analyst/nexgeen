import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkDatabase() {
  const testEmail = 'regression-149-1769401171580@example.com';

  console.log('========================================');
  console.log('Feature #149 Database Check');
  console.log('========================================');
  console.log('Test Email:', testEmail);
  console.log('');

  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail));

  console.log('Users Found:', foundUsers.length);
  console.log('');

  if (foundUsers.length === 1) {
    console.log('✅ SUCCESS: Exactly ONE user record created');
    console.log('   Double-click prevention is WORKING!');
    console.log('');
    console.log('User Details:');
    console.log('  - ID:', foundUsers[0].id);
    console.log('  - Name:', foundUsers[0].name);
    console.log('  - Email:', foundUsers[0].email);
    console.log('  - Role:', foundUsers[0].role);
    console.log('  - Created:', foundUsers[0].createdAt);

    // Cleanup
    await db.delete(users).where(eq(users.email, testEmail));
    console.log('');
    console.log('✅ Test user cleaned up');
    process.exit(0);
  } else if (foundUsers.length === 0) {
    console.log('❌ FAIL: No users created');
    console.log('   The form may not have submitted');
    process.exit(1);
  } else {
    console.log('❌ FAIL: Multiple users created!');
    console.log('   REGRESSION DETECTED!');
    console.log('   Expected: 1, Actual:', foundUsers.length);

    // Cleanup
    await db.delete(users).where(eq(users.email, testEmail));
    console.log('');
    console.log('✅ Cleaned up', foundUsers.length, 'duplicate users');
    process.exit(1);
  }
}

checkDatabase().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
