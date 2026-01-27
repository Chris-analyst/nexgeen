import { db } from '@/lib/db/drizzle';
import { eq } from 'drizzle-orm';
import { users } from '@/lib/db/schema';
import { generateEmailVerificationToken } from '@/lib/auth/email-verification';

async function main() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test-feature-22-regression@example.com'))
    .limit(1);

  if (!user) {
    console.log('User not found');
    process.exit(1);
  }

  console.log('User ID:', user.id);
  console.log('Email verified:', user.emailVerified);

  const token = await generateEmailVerificationToken(user.email, user.id);
  console.log('\nNew verification token:');
  console.log(token);
  console.log('\nFull URL:');
  console.log(`http://localhost:3000/auth/verify-email?token=${token}`);
}

main().catch(console.error);
