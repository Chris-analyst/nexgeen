import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/session';

/**
 * Debug endpoint to check session token information
 * This is for testing Feature #131 - Session Refresh
 */
export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get('session');

  if (!sessionCookie) {
    return NextResponse.json({
      error: 'No session cookie found',
      loggedIn: false
    });
  }

  try {
    const payload = await verifyToken(sessionCookie.value);
    const now = Math.floor(Date.now() / 1000);

    if (!payload.exp) {
      return NextResponse.json({
        error: 'Token has no expiration',
        payload
      });
    }

    const secondsUntilExpiry = payload.exp - now;
    const daysUntilExpiry = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
    const hoursUntilExpiry = Math.floor((secondsUntilExpiry % (24 * 60 * 60)) / (60 * 60));
    const minutesUntilExpiry = Math.floor((secondsUntilExpiry % (60 * 60)) / 60);

    const issuedAt = new Date(payload.iat! * 1000).toISOString();
    const expiresAt = new Date(payload.exp * 1000).toISOString();

    return NextResponse.json({
      success: true,
      loggedIn: true,
      userId: payload.user?.id,
      issuedAt,
      expiresAt,
      timeUntilExpiry: `${daysUntilExpiry}d ${hoursUntilExpiry}h ${minutesUntilExpiry}m`,
      secondsUntilExpiry,
      shouldRefresh: secondsUntilExpiry <= (24 * 60 * 60),
      message: secondsUntilExpiry <= (24 * 60 * 60)
        ? 'Token should be refreshed on next request'
        : 'Token is fresh, no refresh needed'
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Invalid or expired token',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
