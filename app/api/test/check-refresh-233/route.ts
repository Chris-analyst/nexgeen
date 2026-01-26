import { NextRequest, NextResponse } from 'next/server';
import { shouldRefreshSession, verifyToken } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    // Check if token should be refreshed
    const refreshCheck = await shouldRefreshSession(token);

    // Get token info
    const payload = await verifyToken(token);
    const now = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = payload.exp! - now;
    const hoursUntilExpiry = Math.floor(secondsUntilExpiry / 3600);
    const daysUntilExpiry = Math.floor(hoursUntilExpiry / 24);

    return NextResponse.json({
      shouldRefresh: refreshCheck.shouldRefresh,
      tokenInfo: {
        expiresAt: new Date(payload.exp! * 1000).toISOString(),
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
