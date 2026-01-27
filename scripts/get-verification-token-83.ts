import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import { generateEmailVerificationToken, generateVerificationUrl } from '../lib/auth/email-verification';

const TEST_EMAIL = 'feature_83_test_1740636993108@example.com';

async function getVerificationToken() {
  try {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, TEST_EMAIL))
      .limit(1);

    if (!user) {
      console.log('User not found');
      return;
    }

    // Generate a new verification token
    const token = await generateEmailVerificationToken(user.email, user.id!);
    const url = generateVerificationUrl(token);

    console.log('\n' + '='.repeat(70));
    console.log('VERIFICATION TOKEN FOR FEATURE #83 TEST');
    console.log('='.repeat(70));
    console.log('\nUser:', user.email);
    console.log('User ID:', user.id);
    console.log('\nFull Verification URL:');
    console.log(url);
    console.log('\nToken (first 50 chars):');
    console.log(token.substring(0, 50) + '...');
    console.log('\n' + '='.repeat(70));
    console.log('\nYou can now visit this URL to verify the email');
    console.log('Or use the browser automation to navigate there.');
  } catch (error) {
    console.error('Error:', error);
  }
}

getVerificationToken();
