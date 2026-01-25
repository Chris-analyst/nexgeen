import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth/session';

const protectedRoutes = '/dashboard';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');
  const isProtectedRoute = pathname.startsWith(protectedRoutes);

  // If trying to access protected route without session, redirect to login
  if (isProtectedRoute && !sessionCookie) {
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // If session exists, verify it's still valid
  if (sessionCookie) {
    try {
      // Verify the token - will throw if expired
      await verifyToken(sessionCookie.value);

      // Session is valid, continue
      return NextResponse.next();
    } catch (error) {
      // Session is expired or invalid
      console.error('Session verification failed:', error);

      // Clear the invalid session cookie
      const res = NextResponse.next();
      res.cookies.delete('session');

      // If trying to access protected route, redirect to login with session expired message
      if (isProtectedRoute) {
        const url = request.nextUrl.clone();
        url.pathname = '/sign-in';
        url.searchParams.set('redirect', pathname);
        url.searchParams.set('error', 'session_expired');
        return NextResponse.redirect(url);
      }

      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
  runtime: 'nodejs'
};
