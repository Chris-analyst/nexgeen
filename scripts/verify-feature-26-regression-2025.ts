import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verify() {
  const result = await db.select().from(users).where(eq(users.email, 'regression-test-26@example.com')).limit(1);

  console.log('Database Verification for Feature #26 Regression Test:');
  console.log('======================================================');
  if (result.length > 0) {
    const user = result[0];
    console.log(JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      updatedAt: user.updatedAt
    }, null, 2));

    if (user.name === 'Regression Test 2026-01-25 Feature 26') {
      console.log('\n✅ Name update VERIFIED in database - NO REGRESSION');
    } else {
      console.log('\n❌ Name NOT updated correctly - REGRESSION DETECTED!');
      console.log('Expected: Regression Test 2026-01-25 Feature 26');
      console.log('Actual:', user.name);
    }

    if (user.avatarUrl && user.avatarUrl.includes('/avatars/')) {
      console.log('✅ Avatar URL verified in database');
    } else {
      console.log('❌ Avatar URL NOT verified in database');
    }
  } else {
    console.log('\n❌ User not found in database');
  }
}

verify().catch(console.error);
