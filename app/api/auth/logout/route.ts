import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

/**
 * API route to clear session cookie
 * Called by other tabs when logout is broadcast via BroadcastChannel
 *
 * This route is called client-side when a logout event is received from another tab.
 * It clears the session cookie, causing the middleware to redirect on the next navigation.
 */
export async function POST(request: NextRequest) {
  try {
    // Clear the session cookie
    (await cookies()).delete('session');

    console.log('[API Logout] Session cookie cleared via API');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API Logout] Error clearing session:', error);
    return NextResponse.json({ success: false, error: 'Failed to clear session' }, { status: 500 });
  }
}
