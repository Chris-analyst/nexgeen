import { NextRequest, NextResponse } from 'next/server';
import { shouldRefreshSession } from '@/lib/auth/session';

interface JWTPayload {
  user?: {
    id: string;
    role: string;
  };
  exp?: number;
  iat?: number;
}

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    // Check if token should be refreshed
    const refreshCheck = await shouldRefreshSession(token);

    // Get token info by verifying JWT directly
    const key = new TextEncoder().encode(process.env.AUTH_SECRET);
    const { jwtVerify } = await import('jose');
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });

    const typedPayload = payload as JWTPayload;
    const now = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = (typedPayload.exp || 0) - now;
    const hoursUntilExpiry = Math.floor(secondsUntilExpiry / 3600);
    const daysUntilExpiry = Math.floor(hoursUntilExpiry / 24);

    return NextResponse.json({
      shouldRefresh: refreshCheck.shouldRefresh,
      tokenInfo: {
        expiresAt: typedPayload.exp ? new Date(typedPayload.exp * 1000).toISOString() : 'unknown',
        daysUntilExpiry,
        hoursUntilExpiry,
        secondsUntilExpiry
      },
      refreshThreshold: 'within 24 hours (86400 seconds)'
    });
  } catch (error) {
    console.error('Error checking refresh:', error);
    return NextResponse.json({ error: 'Failed to check refresh' }, { status: 500 });
  }
}
