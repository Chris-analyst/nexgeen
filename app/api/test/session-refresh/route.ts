import { NextRequest, NextResponse } from 'next/server';
import { shouldRefreshSession, createNewSessionToken } from '@/lib/auth/session';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({
      error: 'Missing token parameter',
      usage: 'GET /api/test/session-refresh?token=<jwt_token>'
    }, { status: 400 });
  }

  try {
    // Test 1: Check if token should be refreshed
    const refreshCheck = await shouldRefreshSession(token);

    // Test 2: If it should be refreshed, create a new token
    let newToken = null;
    let newTokenPayload = null;

    if (refreshCheck.shouldRefresh && refreshCheck.userId) {
      newToken = await createNewSessionToken(refreshCheck.userId);

      if (newToken) {
        // Decode new token to show expiration
        const { verifyToken } = await import('@/lib/auth/session');
        newTokenPayload = await verifyToken(newToken);
      }
    }

    return NextResponse.json({
      test: 'Feature #131 - Session Refresh',
      results: {
        step1_refreshCheck: refreshCheck,
        step2_newTokenCreated: !!newToken,
        step3_newTokenPayload: newTokenPayload ? {
          userId: newTokenPayload.user?.id,
          role: newTokenPayload.user?.role,
          expires: newTokenPayload.expires
        } : null,
        conclusion: refreshCheck.shouldRefresh && newToken ? 'PASS' : 'FAIL'
      }
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Test failed',
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
