import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth/session';

const protectedRoutes = '/dashboard';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');
  const isProtectedRoute = pathname.startsWith(protectedRoutes);

  console.log('[Middleware] Path:', pathname, 'Protected:', isProtectedRoute, 'Has session:', !!sessionCookie);

  // If trying to access protected route without session, redirect to login
  if (isProtectedRoute && !sessionCookie) {
    console.log('[Middleware] No session cookie, redirecting to login');
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // If session exists, verify it's still valid
  if (sessionCookie) {
    try {
      // Verify the token - will throw if expired
      const decoded = await verifyToken(sessionCookie.value);
      console.log('[Middleware] Session valid for user:', decoded.user?.id);

      // Session is valid, continue
      return NextResponse.next();
    } catch (error) {
      // Session is expired or invalid
      console.error('[Middleware] Session verification failed:', error);

      // If trying to access protected route, redirect to login with session expired message
      if (isProtectedRoute) {
        console.log('[Middleware] Protected route + invalid session, redirecting with error');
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

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
  runtime: 'nodejs'
};
