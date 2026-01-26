/**
 * Rate limiting utilities to prevent API abuse
 *
 * This implements an in-memory rate limiter using JavaScript Maps.
 * For production with multiple instances, consider using Redis-based rate limiting.
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
  windowStart: number;
}

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetTime: number; // Unix timestamp
  retryAfter?: number; // Seconds until retry (only when rate limited)
}

// In-memory store for rate limiting
// Key: identifier (IP address or user ID)
// Value: RateLimitEntry
const rateLimitStore = new Map<string, RateLimitEntry>();

// Default rate limit configurations
export const DEFAULT_RATE_LIMITS = {
  // Public endpoints: 100 requests per 15 minutes
  public: { windowMs: 15 * 60 * 1000, maxRequests: 100 },

  // Auth endpoints (login, register): 5 requests per 15 minutes
  auth: { windowMs: 15 * 60 * 1000, maxRequests: 5 },

  // API endpoints for authenticated users: 60 requests per minute
  api: { windowMs: 60 * 1000, maxRequests: 60 },

  // Admin endpoints: 200 requests per minute
  admin: { windowMs: 60 * 1000, maxRequests: 200 },

  // Stripe webhooks: 100 requests per minute (webhooks can be bursty)
  webhook: { windowMs: 60 * 1000, maxRequests: 100 },
} as const;

/**
 * Clean up expired entries from the rate limit store
 * This should be called periodically to prevent memory leaks
 */
export function cleanupExpiredEntries() {
  const now = Date.now();
  let cleaned = 0;

  const entries = Array.from(rateLimitStore.entries());
  for (const [key, entry] of entries) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
      cleaned++;
    }
  }

  if (cleaned > 0) {
    console.log(`[RateLimit] Cleaned up ${cleaned} expired entries`);
  }

  return cleaned;
}

/**
 * Check if a request should be rate limited
 *
 * @param identifier - Unique identifier (IP address, user ID, etc.)
 * @param config - Rate limit configuration
 * @returns RateLimitResult with success status and headers
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  // If no entry exists or window has expired, create new entry
  if (!entry || entry.resetTime < now) {
    const newEntry: RateLimitEntry = {
      count: 1,
      resetTime: now + config.windowMs,
      windowStart: now,
    };

    rateLimitStore.set(identifier, newEntry);

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      resetTime: newEntry.resetTime,
    };
  }

  // Entry exists and is within window
  const remainingRequests = config.maxRequests - entry.count;

  if (entry.count >= config.maxRequests) {
    // Rate limit exceeded
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000);

    return {
      success: false,
      limit: config.maxRequests,
      remaining: 0,
      resetTime: entry.resetTime,
      retryAfter,
    };
  }

  // Increment count and allow request
  entry.count++;

  return {
    success: true,
    limit: config.maxRequests,
    remaining: remainingRequests - 1,
    resetTime: entry.resetTime,
  };
}

/**
 * Extract client IP address from request headers
 *
 * @param headers - Request headers
 * @returns IP address string
 */
export function getClientIp(headers: Headers): string {
  // Check various headers for IP address (ordered by priority)
  const ipHeaders = [
    'x-forwarded-for', // Standard header when behind proxy
    'x-real-ip', // Nginx
    'cf-connecting-ip', // Cloudflare
    'x-client-ip', // Some CDNs
  ];

  for (const header of ipHeaders) {
    const value = headers.get(header);
    if (value) {
      // x-forwarded-for can contain multiple IPs, use the first one
      return value.split(',')[0].trim();
    }
  }

  // Fallback to a default (in production, this should be the actual IP)
  return 'unknown';
}

/**
 * Reset rate limit for a specific identifier
 * Useful for testing or admin actions
 *
 * @param identifier - Unique identifier
 * @returns true if entry was deleted, false if not found
 */
export function resetRateLimit(identifier: string): boolean {
  return rateLimitStore.delete(identifier);
}

/**
 * Get current rate limit status for an identifier
 *
 * @param identifier - Unique identifier
 * @returns RateLimitEntry or undefined
 */
export function getRateLimitStatus(identifier: string): RateLimitEntry | undefined {
  return rateLimitStore.get(identifier);
}

/**
 * Get statistics about the rate limit store
 * Useful for monitoring
 */
export function getRateLimitStats() {
  return {
    totalEntries: rateLimitStore.size,
    entries: Array.from(rateLimitStore.entries()).map(([key, entry]) => ({
      identifier: key.substring(0, 10) + '...', // Partially redact
      count: entry.count,
      resetTime: new Date(entry.resetTime).toISOString(),
    })),
  };
}

// Cleanup expired entries every 5 minutes
if (typeof window === 'undefined') {
  // Only run in server environment
  setInterval(() => {
    cleanupExpiredEntries();
  }, 5 * 60 * 1000);
}
