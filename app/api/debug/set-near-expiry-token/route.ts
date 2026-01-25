import { NextRequest, NextResponse } from 'next/server';
import { SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

const key = new TextEncoder().encode(process.env.AUTH_SECRET || 'your-secret-key-min-32-chars-long');

type SessionData = {
  user: { id: string };
  expires: string;
};

/**
 * Debug endpoint to create a near-expiry token for testing
 * This simulates a token that's 6 days old and will expire in 1 hour
 * This should trigger the automatic refresh mechanism
 */
export async function GET(request: NextRequest) {
  try {
    // Get current user from session
    const sessionCookie = (await cookies()).get('session');

    if (!sessionCookie) {
      return NextResponse.json({
        error: 'Not logged in'
      });
    }

    // Decode token to get user ID (without verification for this debug endpoint)
    const parts = sessionCookie.value.split('.');
    const payload = JSON.parse(
      Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString()
    );

    const userId = payload.user?.id;
    if (!userId) {
      return NextResponse.json({
        error: 'Invalid token: no user ID'
      });
    }

    // Verify user exists
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user) {
      return NextResponse.json({
        error: 'User not found'
      });
    }

    // Create a token that appears to be 6 days old and expires in 1 hour
    const now = Math.floor(Date.now() / 1000);
    const sixDaysAgo = now - (6 * 24 * 60 * 60);
    const oneHourFromNow = now + (60 * 60);

    const session: SessionData = {
      user: { id: user.id! },
      expires: new Date(oneHourFromNow * 1000).toISOString(),
    };

    const nearExpiryToken = await new SignJWT(session)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(sixDaysAgo)
      .setExpirationTime(oneHourFromNow)
      .sign(key);

    // Set the near-expiry token as a cookie
    const response = NextResponse.json({
      success: true,
      message: 'Near-expiry token set',
      userId: user.id,
      issuedAt: new Date(sixDaysAgo * 1000).toISOString(),
      expiresAt: new Date(oneHourFromNow * 1000).toISOString(),
      timeUntilExpiry: '1 hour',
      shouldRefresh: true,
      nextSteps: [
        '1. Token is now set to expire in 1 hour',
        '2. Navigate to any protected route (e.g., /dashboard)',
        '3. The middleware should automatically refresh the token',
        '4. Check /api/debug/session-info to see the refreshed token'
      ]
    });

    // Cookie expires in 7 days (for the new token that will be created)
    const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    response.cookies.set('session', nearExpiryToken, {
      expires: expiresInSevenDays,
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
    });

    return response;
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to create near-expiry token',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
