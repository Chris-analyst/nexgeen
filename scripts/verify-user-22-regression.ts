import { generateEmailVerificationToken, generateVerificationUrl } from '../lib/auth/email-verification';
import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyTestUser() {
  const email = 'test22-regression-v2-1737877100@example.com';

  // Get the user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('User not found');
    return;
  }

  console.log('Found user:', user.name);
  console.log('User ID:', user.id);
  console.log('Current emailVerified:', user.emailVerified);

  // Generate verification token
  const token = await generateEmailVerificationToken(user.email, user.id!);
  const url = generateVerificationUrl(token);

  console.log('\n=== Verification URL ===');
  console.log(url);
  console.log('\n=== Token ===');
  console.log(token);
}

verifyTestUser().catch(console.error);
