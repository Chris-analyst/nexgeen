import { SignJWT, jwtVerify } from 'jose';

const key = new TextEncoder().encode(process.env.AUTH_SECRET);

export type EmailVerificationToken = {
  email: string;
  userId: string;
  type: 'email_verification';
};

/**
 * Generate an email verification token that expires in 24 hours
 */
export async function generateEmailVerificationToken(
  email: string,
  userId: string
): Promise<string> {
  const expiresInSeconds = 24 * 60 * 60; // 24 hours

  const token = await new SignJWT({
    email,
    userId,
    type: 'email_verification',
  } as EmailVerificationToken)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(key);

  return token;
}

/**
 * Verify an email verification token
 */
export async function verifyEmailVerificationToken(
  token: string
): Promise<EmailVerificationToken | null> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });

    // Verify this is an email verification token
    if (payload.type !== 'email_verification') {
      return null;
    }

    return payload as unknown as EmailVerificationToken;
  } catch (error) {
    console.error('Email verification token verification failed:', error);
    return null;
  }
}

/**
 * Generate the email verification URL
 */
export function generateVerificationUrl(token: string): string {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/auth/verify-email?token=${encodeURIComponent(token)}`;
}

/**
 * Log verification email to console (development mode)
 * In production, this would send a real email
 *
 * SECURITY: Token is redacted in logs to prevent sensitive data exposure
 */
export function logVerificationEmail(email: string, verificationUrl: string): void {
  // Redact the token from the URL for logging
  const url = new URL(verificationUrl);
  const token = url.searchParams.get('token');
  const redactedUrl = token
    ? url.toString().replace(token, token.substring(0, 16) + '...' + token.substring(token.length - 8))
    : verificationUrl;

  console.log('\n' + '='.repeat(70));
  console.log('📧 EMAIL VERIFICATION (Development Mode)');
  console.log('='.repeat(70));
  console.log(`To: ${email}`);
  console.log(`Subject: Verify your email address`);
  console.log('\n' + '-'.repeat(70));
  console.log(`Thank you for registering with NexGeen!`);
  console.log(`\nPlease verify your email address by clicking the link below:`);
  console.log(`\n${redactedUrl}`);
  console.log(`\nThis link will expire in 24 hours.`);
  console.log('\nIf you did not create an account, please ignore this email.');
  console.log('='.repeat(70) + '\n');
}
