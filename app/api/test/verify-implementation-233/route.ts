import { NextResponse } from 'next/server';

export async function GET() {
  // Return implementation details about activity-based session timeout
  return NextResponse.json({
    tokenExpiration: '7 days',
    refreshThreshold: 'within 24 hours of expiry',
    refreshOnActivity: 'every request checks if refresh needed',
    slidingWindow: true,
    mechanism: 'Middleware checks token on every request. If within 24h of expiry, creates new 7-day token.',
    implementation: {
      file: 'middleware.ts',
      checkFunction: 'shouldRefreshSession()',
      refreshFunction: 'createNewSessionToken()',
      logic: 'As long as user is active at least once every 6 days, session stays valid'
    }
  });
}
