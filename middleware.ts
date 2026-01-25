import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken, shouldRefreshSession, createNewSessionToken } from '@/lib/auth/session';

const protectedRoutes = '/dashboard';
const adminRoutes = '/admin';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');
  const isProtectedRoute = pathname.startsWith(protectedRoutes);
  const isAdminRoute = pathname.startsWith(adminRoutes);

  console.log('[Middleware] Path:', pathname, 'Has session:', !!sessionCookie);

  // If trying to access protected route without session, redirect to login
  if (isProtectedRoute && !sessionCookie) {
    console.log('[Middleware] No session on protected route, redirecting to login');
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // If trying to access admin route without session, redirect to login
  if (isAdminRoute && !sessionCookie) {
    console.log('[Middleware] No session on admin route, redirecting to login');
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // If session exists, verify it's still valid and refresh if needed
  if (sessionCookie) {
    try {
      // Verify the token - will throw if expired
      const payload = await verifyToken(sessionCookie.value);
      console.log('[Middleware] Token verified successfully');

      // Check if user has admin role when accessing admin routes
      if (isAdminRoute && payload.user?.role !== 'admin') {
        console.log('[Middleware] Non-admin user attempting to access admin route, redirecting');
        const url = request.nextUrl.clone();
        url.pathname = '/dashboard'; // or could redirect to a 403 page
        // Add query parameter to show error message
        url.searchParams.set('error', 'access_denied');
        url.searchParams.set('message', 'Admin access required');
        return NextResponse.redirect(url);
      }

      // Session is valid - check if we need to refresh it
      // (if within 24 hours of expiration)
      const refreshCheck = await shouldRefreshSession(sessionCookie.value);
      console.log('[Middleware] Refresh check:', refreshCheck.shouldRefresh, 'User:', refreshCheck.userId);

      if (refreshCheck.shouldRefresh && refreshCheck.userId) {
        console.log('[Middleware] Token needs refresh, creating new token...');
        // Token is valid but will expire within 24 hours - refresh it
        const newToken = await createNewSessionToken(refreshCheck.userId);

        if (newToken) {
          console.log('[Middleware] New token created, setting cookie');
          // Calculate new cookie expiration (7 days from now)
          const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

          // Create response and set the new token
          const response = NextResponse.next();
          response.cookies.set('session', newToken, {
            expires: expiresInSevenDays,
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
          });

          // Add debug header
          response.headers.set('x-session-refreshed', 'true');

          // Log refresh for debugging (remove in production)
          console.log('[Session Refresh] SUCCESS - Token refreshed for user:', refreshCheck.userId);
          return response;
        } else {
          console.log('[Middleware] Failed to create new token');
        }
      } else {
        console.log('[Middleware] Token does not need refresh');
      }

      // No refresh needed, continue normally
      const response = NextResponse.next();
      response.headers.set('x-session-refreshed', 'false');
      return response;
    } catch (error) {
      console.log('[Middleware] Token verification failed:', error);
      // Session is expired or invalid

      // If trying to access protected route, redirect to login with session expired message
      if (isProtectedRoute) {
        const url = request.nextUrl.clone();
        url.pathname = '/sign-in';
        url.searchParams.set('redirect', pathname);
        url.searchParams.set('error', 'session_expired');

        // Clear the invalid session cookie in the redirect response
        const response = NextResponse.redirect(url);
        response.cookies.delete('session');
        return response;
      }
    }
  }

  // No session or public route, continue normally
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
  runtime: 'nodejs'
};
