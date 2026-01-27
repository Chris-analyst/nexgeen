import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq, count } from 'drizzle-orm';

async function checkDuplicateEmail() {
  const email = 'test_duplicate_feature_14@example.com';

  console.log(`\n=== Feature #14: Duplicate Email Check ===`);
  console.log(`Testing email: ${email}\n`);

  // Check how many users exist with this email
  const result = await db
    .select({ count: count() })
    .from(users)
    .where(eq(users.email, email));

  const userCount = result[0]?.count || 0;

  console.log(`✓ Number of users with this email: ${userCount}`);

  if (userCount === 1) {
    console.log('✓ PASS: Only ONE user account exists (no duplicate created)\n');
    console.log('=== Feature #14 VERIFIED: PASSING ===\n');
    process.exit(0);
  } else if (userCount === 0) {
    console.log('✗ FAIL: No user found (first registration may have failed)\n');
    console.log('=== Feature #14 VERIFIED: FAILING ===\n');
    process.exit(1);
  } else {
    console.log(`✗ FAIL: ${userCount} users found with same email (duplicate created!)\n`);
    console.log('=== Feature #14 VERIFIED: FAILING ===\n');
    process.exit(1);
  }
}

checkDuplicateEmail().catch(console.error);
