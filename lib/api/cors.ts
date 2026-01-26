/**
 * CORS (Cross-Origin Resource Sharing) Configuration
 *
 * Security: Prevents unauthorized cross-origin requests to API endpoints
 * Compliance: OWASP ASVS 5.1.2, OWASP CSRF Prevention
 *
 * This module provides CORS protection for Next.js API routes.
 * Only trusted origins are allowed to make requests with credentials.
 */

import { NextRequest, NextResponse } from 'next/server';

/**
 * Get trusted origins based on environment
 * - Production: Explicitly allowed production domains
 * - Development: localhost and local network addresses
 */
function getTrustedOrigins(): string[] {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const isDevelopment = process.env.NODE_ENV === 'development';

  if (isDevelopment) {
    // Development: Allow localhost variants
    return [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001', // Common alternative port
      'http://127.0.0.1:3001',
      baseUrl,
    ];
  }

  // Production: Only allow explicitly configured base URL
  // Add additional production origins as comma-separated in ALLOWED_ORIGINS env var
  const allowedOrigins = process.env.ALLOWED_ORIGINS;
  if (allowedOrigins) {
    return allowedOrigins.split(',').map(origin => origin.trim());
  }

  return [baseUrl];
}

/**
 * Check if an origin is trusted
 */
function isTrustedOrigin(origin: string | null): boolean {
  // No origin header (same-origin request, non-browser, or mobile app)
  if (!origin) {
    return false; // Require explicit origin for safety
  }

  const trustedOrigins = getTrustedOrigins();
  return trustedOrigins.some(trusted => {
    // Exact match
    if (origin === trusted) return true;

    // Wildcard subdomain support (e.g., https://*.example.com)
    if (trusted.includes('*')) {
      const pattern = trusted.replace(/\*/g, '.*');
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(origin);
    }

    return false;
  });
}

/**
 * CORS options interface
 */
export interface CORSOptions {
  /**
   * HTTP methods allowed for this endpoint
   * @default ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
   */
  allowedMethods?: string[];

  /**
   * Request headers allowed in preflight requests
   * @default ['Content-Type', 'Authorization']
   */
  allowedHeaders?: string[];

  /**
   * Response headers exposed to browser
   * @default []
   */
  exposedHeaders?: string[];

  /**
   * Allow credentials (cookies, authorization headers)
   * @default true (only for trusted origins)
   */
  credentials?: boolean;

  /**
   * Preflight request cache duration (seconds)
   * @default 3600 (1 hour)
   */
  maxAge?: number;
}

const DEFAULT_CORS_OPTIONS: CORSOptions = {
  allowedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: [],
  credentials: true,
  maxAge: 3600, // 1 hour
};

/**
 * Apply CORS headers to a NextResponse
 *
 * SECURITY NOTES:
 * 1. Credentials (cookies) only sent to trusted origins
 * 2. Preflight caching limited to reduce attack surface
 * 3. Origin validation prevents unauthorized cross-origin requests
 * 4. Wildcard origins never used with credentials (prevents CSRF)
 *
 * @param response - The NextResponse to modify
 * @param origin - The Origin header from request
 * @param options - CORS configuration options
 * @returns Response with CORS headers applied
 */
export function applyCORSHeaders(
  response: NextResponse,
  origin: string | null,
  options: CORSOptions = {}
): NextResponse {
  const opts = { ...DEFAULT_CORS_OPTIONS, ...options };

  // Check if origin is trusted before allowing credentials
  const trusted = isTrustedOrigin(origin);

  if (trusted && origin) {
    // TRUSTED ORIGIN: Set specific origin (not wildcard) with credentials
    response.headers.set('Access-Control-Allow-Origin', origin);

    if (opts.credentials) {
      response.headers.set('Access-Control-Allow-Credentials', 'true');
    }

    // Expose specific headers if needed
    if (opts.exposedHeaders && opts.exposedHeaders.length > 0) {
      response.headers.set(
        'Access-Control-Expose-Headers',
        opts.exposedHeaders.join(', ')
      );
    }
  } else {
    // UNTRUSTED ORIGIN:
    // - Return null for Allow-Origin (browser blocks request)
    // - No credentials allowed
    // - This prevents CSRF attacks from malicious websites

    if (origin) {
      // Origin present but not trusted - explicitly deny
      response.headers.set('Access-Control-Allow-Origin', 'null');
    }
    // If no origin header, don't set Allow-Origin (same-origin request)
  }

  // Set allowed methods (for preflight)
  const methods = opts.allowedMethods ?? DEFAULT_CORS_OPTIONS.allowedMethods;
  if (methods) {
    response.headers.set('Access-Control-Allow-Methods', methods.join(', '));
  }

  // Set allowed headers (for preflight)
  const headers = opts.allowedHeaders ?? DEFAULT_CORS_OPTIONS.allowedHeaders;
  if (headers) {
    response.headers.set('Access-Control-Allow-Headers', headers.join(', '));
  }

  // Set preflight cache duration
  const maxAge = opts.maxAge ?? DEFAULT_CORS_OPTIONS.maxAge;
  response.headers.set('Access-Control-Max-Age', String(maxAge));

  return response;
}

/**
 * Handle CORS preflight OPTIONS request
 *
 * Browsers send preflight requests before:
 * - Non-simple methods (PUT, PATCH, DELETE)
 * - Custom headers
 * - Credentials with non-GET/HEAD
 *
 * @param request - The incoming NextRequest
 * @param options - CORS configuration options
 * @returns NextResponse for preflight request
 */
export function handleCORSPreflight(
  request: NextRequest,
  options: CORSOptions = {}
): NextResponse {
  const origin = request.headers.get('origin');
  const response = new NextResponse(null, { status: 204 }); // No Content

  console.log('[CORS] Preflight request from origin:', origin);

  return applyCORSHeaders(response, origin, options);
}

/**
 * Validate CORS for actual request
 *
 * Checks if the request origin is trusted and returns appropriate response.
 * Should be called at the start of API route handlers.
 *
 * @param request - The incoming NextRequest
 * @param options - CORS configuration options
 * @returns NextResponse if CORS check fails (to return early), null if OK
 */
export function validateCORS(
  request: NextRequest,
  options: CORSOptions = {}
): NextResponse | null {
  const origin = request.headers.get('origin');

  // No origin header = same-origin request (allow)
  if (!origin) {
    console.log('[CORS] Same-origin request (no Origin header)');
    return null;
  }

  // Check if origin is trusted
  if (!isTrustedOrigin(origin)) {
    console.warn('[CORS] BLOCKED untrusted origin:', origin);

    return NextResponse.json(
      {
        error: 'Origin not allowed',
        message: 'Cross-origin requests are not permitted from this origin.',
      },
      { status: 403 }
    );
  }

  console.log('[CORS] ALLOWED request from trusted origin:', origin);
  return null;
}

/**
 * Wrapper to apply CORS to API route responses
 *
 * Use this to automatically add CORS headers to successful responses.
 *
 * @param response - The response to modify
 * @param request - The original request (to get Origin header)
 * @param options - CORS configuration options
 * @returns Response with CORS headers
 */
export function withCORS(
  response: NextResponse,
  request: NextRequest,
  options: CORSOptions = {}
): NextResponse {
  const origin = request.headers.get('origin');
  return applyCORSHeaders(response, origin, options);
}

/**
 * Create a CORS-protected API route handler
 *
 * Higher-order function that wraps API route handlers with CORS protection.
 * Automatically handles preflight and validates origins.
 *
 * @param handler - The API route handler function
 * @param options - CORS configuration options
 * @returns Wrapped handler with CORS protection
 *
 * @example
 * ```ts
 * export const GET = withCORSRoute(async (request: NextRequest) => {
 *   // Your handler code here
 *   return NextResponse.json({ data: 'hello' });
 * });
 * ```
 */
export function withCORSRoute(
  handler: (request: NextRequest) => Promise<NextResponse>,
  options: CORSOptions = {}
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Handle preflight
    if (request.method === 'OPTIONS') {
      return handleCORSPreflight(request, options);
    }

    // Validate CORS
    const corsError = validateCORS(request, options);
    if (corsError) {
      return corsError;
    }

    // Call actual handler
    const response = await handler(request);

    // Apply CORS headers to response
    return withCORS(response, request, options);
  };
}
