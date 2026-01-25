import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verify() {
  const result = await db.select().from(users).where(eq(users.email, 'regression-test-26@example.com')).limit(1);

console.log('Database Verification for Feature #26:');
console.log('=======================================');
console.log(JSON.stringify(result, null, 2));

if (result.length > 0) {
  const user = result[0];
  console.log('\n✅ User found in database:');
  console.log(`   Name: ${user.name}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Avatar URL: ${user.avatarUrl || 'Not set'}`);

  if (user.name === 'Updated Name - Feature 26 Test') {
    console.log('\n✅ Name update verified in database');
  } else {
    console.log('\n❌ Name update NOT verified in database');
  }

  if (user.avatarUrl && user.avatarUrl.includes('/avatars/')) {
    console.log('✅ Avatar upload verified in database');
  } else {
    console.log('❌ Avatar upload NOT verified in database');
  }
} else {
  console.log('\n❌ User not found in database');
}
}

verify().catch(console.error);
