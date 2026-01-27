import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { jwtVerify } from 'jose';

const key = new TextEncoder().encode(process.env.AUTH_SECRET);

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({
        error: 'No session found'
      }, { status: 401 });
    }

    // Get the raw session cookie
    const sessionCookie = request.cookies.get('session')?.value;

    if (!sessionCookie) {
      return NextResponse.json({
        error: 'No session cookie found'
      }, { status: 401 });
    }

    // Decode the JWT token to get expiration details
    const parts = sessionCookie.split('.');
    if (parts.length !== 3) {
      return NextResponse.json({
        error: 'Invalid JWT format'
      }, { status: 400 });
    }

    // Decode the payload (base64url)
    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64').toString()
    );

    // Verify the token
    const { payload: verified } = await jwtVerify(
      sessionCookie,
      key,
      { algorithms: ['HS256'] }
    );

    const now = Math.floor(Date.now() / 1000);
    const timeUntilExpiry = payload.exp - now;
    const daysUntilExpiry = timeUntilExpiry / (24 * 60 * 60);
    const totalDuration = payload.exp - payload.iat;

    return NextResponse.json({
      success: true,
      jwtDetails: {
        issuedAt: new Date(payload.iat * 1000).toISOString(),
        expiresAt: new Date(payload.exp * 1000).toISOString(),
        currentTime: new Date().toISOString(),
        timeUntilExpirySeconds: timeUntilExpiry,
        daysUntilExpiry: daysUntilExpiry.toFixed(2),
        totalDurationSeconds: totalDuration,
        totalDurationDays: (totalDuration / (24 * 60 * 60)).toFixed(2),
        isSevenDays: totalDuration === 604800,
        userId: payload.user?.id,
        role: payload.user?.role
      },
      sessionExpires: session.expires
    });

  } catch (error: any) {
    return NextResponse.json({
      error: 'Failed to verify JWT',
      message: error.message
    }, { status: 500 });
  }
}
