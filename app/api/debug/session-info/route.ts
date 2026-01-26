import { NextRequest, NextResponse } from 'next/server';

interface JWTPayload {
  user?: {
    id: string;
    role: string;
  };
  exp?: number;
  iat?: number;
  expires?: string;
}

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
    // Verify token and get full JWT payload (includes exp, iat from JWT library)
    const key = new TextEncoder().encode(process.env.AUTH_SECRET);
    const { jwtVerify } = await import('jose');
    const { payload } = await jwtVerify(sessionCookie.value, key, {
      algorithms: ['HS256'],
    });

    const typedPayload = payload as JWTPayload;

    const now = Math.floor(Date.now() / 1000);

    if (!typedPayload.exp) {
      return NextResponse.json({
        error: 'Token has no expiration',
        payload
      });
    }

    const secondsUntilExpiry = typedPayload.exp - now;
    const daysUntilExpiry = Math.floor(secondsUntilExpiry / (24 * 60 * 60));
    const hoursUntilExpiry = Math.floor((secondsUntilExpiry % (24 * 60 * 60)) / (60 * 60));
    const minutesUntilExpiry = Math.floor((secondsUntilExpiry % (60 * 60)) / 60);

    const issuedAt = new Date(typedPayload.iat! * 1000).toISOString();
    const expiresAt = new Date(typedPayload.exp * 1000).toISOString();

    return NextResponse.json({
      success: true,
      loggedIn: true,
      userId: typedPayload.user?.id,
      issuedAt,
      expiresAt,
      timeUntilExpiry: `${daysUntilExpiry}d ${hoursUntilExpiry}h ${minutesUntilExpiry}m`,
      secondsUntilExpiry,
      shouldRefresh: secondsUntilExpiry <= (24 * 60 * 60),
      message: secondsUntilExpiry <= (24 * 60 * 60)
        ? 'Token should be refreshed on next request'
        : 'Token is fresh, no refresh needed',
      rawPayload: payload
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Invalid or expired token',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
