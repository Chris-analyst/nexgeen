import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { verifyEmailVerificationToken } from '@/lib/auth/email-verification';

const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required')
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validationResult = verifyEmailSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid token format' },
        { status: 400 }
      );
    }

    const { token } = validationResult.data;

    // Verify the token
    const tokenData = await verifyEmailVerificationToken(token);

    if (!tokenData) {
      return NextResponse.json(
        { error: 'Invalid or expired verification token' },
        { status: 400 }
      );
    }

    // Check if user exists
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, tokenData.email))
      .limit(1);

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if email is already verified
    if (existingUser.emailVerified) {
      return NextResponse.json(
        {
          success: true,
          message: 'Email is already verified',
          alreadyVerified: true
        },
        { status: 200 }
      );
    }

    // Update user's email_verified status
    await db
      .update(users)
      .set({ emailVerified: true })
      .where(eq(users.id, tokenData.userId));

    return NextResponse.json(
      {
        success: true,
        message: 'Email verified successfully'
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { error: 'An error occurred during email verification' },
      { status: 500 }
    );
  }
}
