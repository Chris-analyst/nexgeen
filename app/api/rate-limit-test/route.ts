import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, DEFAULT_RATE_LIMITS, getClientIp } from '@/lib/utils/rate-limit';

export async function GET(request: NextRequest) {
  // Get client IP for rate limiting
  const identifier = getClientIp(request.headers);

  // Check rate limit
  const result = checkRateLimit(identifier, DEFAULT_RATE_LIMITS.public);

  // If rate limited, return 429 response
  if (!result.success) {
    console.log(`[RateLimit] Limit exceeded for ${identifier}`);
    return NextResponse.json(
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
    );
  }

  // Return successful response with rate limit headers
  const response = NextResponse.json({
    message: 'Rate limiting test endpoint',
    timestamp: new Date().toISOString(),
  });

  response.headers.set('X-RateLimit-Limit', result.limit.toString());
  response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
  response.headers.set('X-RateLimit-Reset', new Date(result.resetTime).toISOString());

  return response;
}
