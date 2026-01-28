import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken, shouldRefreshSession, createNewSessionToken } from '@/lib/auth/session';

const protectedRoutes = '/dashboard';
const adminRoutes = '/admin';

// Helper function to generate nonce for CSP (kept for future use)
function generateNonce() {
  return Buffer.from(crypto.randomUUID()).toString('base64');
}

// CSP policy to prevent XSS attacks
const getCSPPolicy = () => {
  const isDevelopment = process.env.NODE_ENV === 'development';

  const policy = [
    // Script sources: allow own domain, inline scripts (required for Next.js), n8n chat CDN
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
    // Style sources: allow own domain, inline styles (for Tailwind CSS), n8n chat CDN
    "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    // Image sources: allow own domain, Unsplash, DiceBear avatars, data URIs
    "img-src 'self' data: https://images.unsplash.com https://*.unsplash.com https://api.dicebear.com",
    // Font sources: allow own domain and Google Fonts
    "font-src 'self' data: https://fonts.gstatic.com https://fonts.googleapis.com",
    // Connect sources: allow own domain for API calls and n8n webhook
    "connect-src 'self' https://n8n.lowcodedesigners.com",
    // Frame sources: none (prevent clickjacking)
    "frame-src 'none'",
    // Object sources: none (prevent plugin vulnerabilities)
    "object-src 'none'",
    // Base URI: restrict to own domain
    "base-uri 'self'",
    // Form action: restrict to own domain
    "form-action 'self'",
    // Frame ancestors: prevent embedding in iframes
    "frame-ancestors 'none'",
    // Upgrade insecure requests
    "upgrade-insecure-requests",
    // Block all mixed content
    "block-all-mixed-content",
  ];

  return policy.join('; ');
};

function applySecurityHeaders(response: NextResponse, nonce: string, isProduction: boolean = false) {
  // Content Security Policy to prevent XSS attacks
  response.headers.set('Content-Security-Policy', getCSPPolicy());

  // Prevent clickjacking attacks
  response.headers.set('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');

  // Enable XSS filtering (browser-side)
  response.headers.set('X-XSS-Protection', '1; mode=block');

  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions policy (formerly Feature-Policy)
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), interest-cohort=()'
  );

  // Feature #41: Strict-Transport-Security (HSTS) header in production with HTTPS
  // This tells browsers to ONLY use HTTPS for the next year (31536000 seconds)
  // includeSubDomains applies HSTS to all subdomains as well
  // preload allows the domain to be included in browser HSTS preload lists
  if (isProduction) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');
  const isProtectedRoute = pathname.startsWith(protectedRoutes);
  const isAdminRoute = pathname.startsWith(adminRoutes);

  // Generate nonce for CSP
  const nonce = generateNonce();

  // Feature #41: HTTPS enforcement in production
  // Redirect HTTP to HTTPS in production (except localhost)
  const isProduction = process.env.NODE_ENV === 'production';
  const url = request.nextUrl.clone();
  const protocol = url.protocol;

  if (isProduction && protocol === 'http:') {
    const hostname = url.hostname;
    // Don't redirect localhost in any environment
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      console.log('[Middleware] Redirecting HTTP to HTTPS for:', hostname);
      url.protocol = 'https:';
      const response = NextResponse.redirect(url);
      return applySecurityHeaders(response, nonce, isProduction);
    }
  }

  console.log('[Middleware] Path:', pathname, 'Has session:', !!sessionCookie);

  // If trying to access protected route without session, redirect to login
  if (isProtectedRoute && !sessionCookie) {
    console.log('[Middleware] No session on protected route, redirecting to login');
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('returnTo', pathname);
    const response = NextResponse.redirect(url);
    return applySecurityHeaders(response, nonce, isProduction);
  }

  // If trying to access admin route without session, redirect to login
  if (isAdminRoute && !sessionCookie) {
    console.log('[Middleware] No session on admin route, redirecting to login');
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.searchParams.set('returnTo', pathname);
    const response = NextResponse.redirect(url);
    return applySecurityHeaders(response, nonce, isProduction);
  }

  // If session exists, verify it's still valid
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
        const response = NextResponse.redirect(url);
        return applySecurityHeaders(response, nonce, isProduction);
      }

      // Session is valid, continue normally
      // Feature #233: Activity-based session timeout (sliding window)
      // Check if we should refresh the session token based on user activity
      const refreshCheck = await shouldRefreshSession(sessionCookie.value);

      if (refreshCheck.shouldRefresh && refreshCheck.userId) {
        // Token is within 24 hours of expiry - refresh it to extend session
        console.log('[Middleware] Refreshing session token (within 24h of expiry)');
        const newToken = await createNewSessionToken(refreshCheck.userId);

        if (newToken) {
          // Create response and set new cookie with refreshed token
          const response = NextResponse.next();
          const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          response.cookies.set('session', newToken, {
            expires: expiresInSevenDays,
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
          });
          return applySecurityHeaders(response, nonce, isProduction);
        }
      }

      // No refresh needed or refresh failed - continue normally
      const response = NextResponse.next();
      return applySecurityHeaders(response, nonce, isProduction);
    } catch (error) {
      console.log('[Middleware] Token verification failed:', error);
      // Session is expired or invalid

      // Feature #28: Check if this is a token version mismatch (concurrent login)
      const errorMessage = error instanceof Error ? error.message : '';
      const isTokenVersionMismatch = errorMessage.includes('Token version mismatch') ||
                                     errorMessage.includes('Session invalidated');

      // If trying to access protected route, redirect to login
      if (isProtectedRoute) {
        const url = request.nextUrl.clone();
        url.pathname = '/sign-in';
        url.searchParams.set('returnTo', pathname);

        // Feature #28: Use specific error message for concurrent login
        if (isTokenVersionMismatch) {
          url.searchParams.set('error', 'session_invalidated');
          url.searchParams.set('message', 'You have been logged in from another device. Please log in again.');
        } else {
          url.searchParams.set('error', 'session_expired');
        }

        // Clear the invalid session cookie in the redirect response
        const response = NextResponse.redirect(url);
        response.cookies.delete('session');
        return applySecurityHeaders(response, nonce, isProduction);
      }
    }
  }

  // No session or public route, continue normally
  const response = NextResponse.next();
  return applySecurityHeaders(response, nonce, isProduction);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
  runtime: 'nodejs'
};
