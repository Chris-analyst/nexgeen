import { db } from '@/lib/db/drizzle';
import { eq } from 'drizzle-orm';
import { users } from '@/lib/db/schema';

async function main() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test-feature-22-regression@example.com'))
    .limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log('✅ User found:');
  console.log('  ID:', user.id);
  console.log('  Email:', user.email);
  console.log('  Name:', user.name);
  console.log('  Email Verified:', user.emailVerified);

  if (user.emailVerified === true) {
    console.log('\n✅ SUCCESS: Email verification flag is set to TRUE');
  } else {
    console.log('\n❌ FAILURE: Email verification flag is still FALSE');
    process.exit(1);
  }
}

main().catch(console.error);
