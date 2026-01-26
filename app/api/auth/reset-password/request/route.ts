import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, passwordResetTokens } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { rateLimiters } from '@/lib/api/rate-limiter';

// Token expires in 1 hour
const TOKEN_EXPIRY_HOURS = 1;

export async function POST(request: NextRequest) {
  // Apply rate limiting (3 requests per 15 minutes for password reset)
  return rateLimiters.auth(request, async () => {
    try {
      const body = await request.json();
      const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find user by email
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    // Always return success to prevent email enumeration
    // But only actually create token if user exists
    if (user) {
      // Generate a secure random token
      const token = randomBytes(32).toString('hex');

      // Calculate expiration time (1 hour from now)
      const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

      // Delete any existing unconsumed tokens for this user
      await db.delete(passwordResetTokens)
        .where(eq(passwordResetTokens.userId, user.id));

      // Create new password reset token
      await db.insert(passwordResetTokens).values({
        token,
        userId: user.id,
        expiresAt,
      });

      // In development, log the reset link to console
      // In production, this would send an email
      const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/reset-password/confirm?token=${token}`;

      // Redact token in logs for security
      const redactedLink = resetLink.replace(
        token,
        token.substring(0, 16) + '...' + token.substring(token.length - 8)
      );

      console.log('========================================');
      console.log('PASSWORD RESET LINK (Development Mode)');
      console.log('========================================');
      console.log(`Email: ${email}`);
      console.log(`Reset Link: ${redactedLink}`);
      console.log(`Expires At: ${expiresAt.toISOString()}`);
      console.log('========================================');
    }

    return NextResponse.json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent.',
    });
    } catch (error) {
      console.error('Password reset request error:', error);
      return NextResponse.json(
        { error: 'An error occurred while processing your request' },
        { status: 500 }
      );
    }
  });
}
