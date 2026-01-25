import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Debug endpoint to set a near-expiry token and redirect to dashboard
 * This tests the automatic refresh mechanism
 */
export async function GET(request: Request) {
  try {
    // Read the pre-generated near-expiry token
    const tokenPath = join(process.cwd(), 'test-near-expiry-token.txt');
    const nearExpiryToken = readFileSync(tokenPath, 'utf-8').trim();

    // Create response that redirects to dashboard
    const response = NextResponse.redirect(new URL('/dashboard', request.url), 307);

    // Set the near-expiry token as a cookie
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
      error: 'Failed to read test token',
      details: error instanceof Error ? error.message : 'Unknown error',
      hint: 'Run test-end-to-end-refresh.ts first to generate the token'
    });
  }
}
