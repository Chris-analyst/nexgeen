import { generateEmailVerificationToken, generateVerificationUrl } from './lib/auth/email-verification';

async function generateToken() {
  const email = 'test22-regression-1737876786@example.com';
  const userId = 'af092e88-d60e-4b08-a233-4c185d16b044';

  const token = await generateEmailVerificationToken(email, userId);
  const url = generateVerificationUrl(token);

  console.log('Verification URL:');
  console.log(url);
  console.log('\nToken:');
  console.log(token);
}

generateToken().catch(console.error);
