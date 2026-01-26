/**
 * Rate limiting middleware for API routes
 *
 * Usage in API routes:
 * import { withRateLimit } from '@/lib/api/rate-limiter';
 *
 * export async function GET(request: Request) {
 *   return withRateLimit(request, () => {
 *     // Your handler code here
 *   });
 * }
 */

import { checkRateLimit, getClientIp, DEFAULT_RATE_LIMITS } from '@/lib/utils/rate-limit';
import type { RateLimitConfig } from '@/lib/utils/rate-limit';
import { NextResponse } from 'next/server';

export interface RateLimitOptions {
  config?: RateLimitConfig;
  keyGenerator?: (request: Request) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

/**
 * Rate limiting middleware wrapper for API handlers
 *
 * @param request - Next.js Request object
 * @param handler - Your API route handler
 * @param options - Rate limiting options
 * @returns NextResponse with rate limit headers
 */
export function withRateLimit(
  request: Request,
  handler: () => Promise<NextResponse> | NextResponse,
  options: RateLimitOptions = {}
): Promise<NextResponse> {
  const {
    config = DEFAULT_RATE_LIMITS.api,
    keyGenerator,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  // Generate identifier for rate limiting
  const identifier = keyGenerator
    ? keyGenerator(request)
    : getClientIp(request.headers);

  // Check rate limit
  const result = checkRateLimit(identifier, config);

  // If rate limited, return 429 response
  if (!result.success) {
    console.log(`[RateLimit] Limit exceeded for ${identifier.substring(0, 20)}...`);

    return Promise.resolve(
      NextResponse.json(
        {
          error: 'Too many requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: result.retryAfter,
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': result.limit.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
            'Retry-After': result.retryAfter!.toString(),
          },
        }
      )
    );
  }

  // Execute handler
  return Promise.resolve(handler()).then((response) => {
    // Add rate limit headers to response
    response.headers.set('X-RateLimit-Limit', result.limit.toString());
    response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
    response.headers.set('X-RateLimit-Reset', new Date(result.resetTime).toISOString());

    return response;
  });
}

/**
 * Create a rate limiter with custom configuration
 * Useful for specific endpoints with different limits
 */
export function createRateLimiter(config: RateLimitConfig) {
  return (request: Request, handler: () => Promise<NextResponse> | NextResponse) => {
    return withRateLimit(request, handler, { config });
  };
}

/**
 * Pre-configured rate limiters for common use cases
 */
export const rateLimiters = {
  // Public endpoints (100 req / 15 min)
  public: createRateLimiter(DEFAULT_RATE_LIMITS.public),

  // Authentication endpoints (5 req / 15 min)
  auth: createRateLimiter(DEFAULT_RATE_LIMITS.auth),

  // General API endpoints (60 req / min)
  api: createRateLimiter(DEFAULT_RATE_LIMITS.api),

  // Admin endpoints (200 req / min)
  admin: createRateLimiter(DEFAULT_RATE_LIMITS.admin),

  // Webhook endpoints (100 req / min)
  webhook: createRateLimiter(DEFAULT_RATE_LIMITS.webhook),
};
