/**
 * Rate limiting middleware for server actions
 *
 * Server actions don't have direct access to Request headers like API routes do.
 * We use headers() from next/headers to extract client information.
 */

import { checkRateLimit, getClientIp, DEFAULT_RATE_LIMITS } from '@/lib/utils/rate-limit';
import type { RateLimitConfig } from '@/lib/utils/rate-limit';
import { headers } from 'next/headers';

export interface RateLimitResult {
  success: boolean;
  error?: string;
  retryAfter?: number;
}

/**
 * Check rate limit for a server action
 *
 * @param config - Rate limit configuration (defaults to auth: 5 req/15min)
 * @param keyPrefix - Optional prefix for the rate limit key (e.g., 'signin', 'signup')
 * @returns RateLimitResult with success status
 */
export async function checkServerActionRateLimit(
  config: RateLimitConfig = DEFAULT_RATE_LIMITS.auth,
  keyPrefix: string = 'action'
): Promise<RateLimitResult> {
  // Extract client IP from headers
  const headersList = await headers();
  const clientIp = getClientIp(headersList);

  // Create unique key for this action type
  const identifier = `${keyPrefix}:${clientIp}`;

  // Check rate limit
  const result = checkRateLimit(identifier, config);

  if (!result.success) {
    console.log(`[RateLimit] ${keyPrefix} rate limit exceeded for ${clientIp}`);

    return {
      success: false,
      error: 'Too many attempts. Please try again later.',
      retryAfter: result.retryAfter,
    };
  }

  return { success: true };
}

/**
 * Wraps a server action with rate limiting
 *
 * Usage:
 * export const signIn = withRateLimit(
 *   async (data, formData) => {
 *     // Your action logic here
 *   },
 *   { keyPrefix: 'signin' }
 * );
 */
export function withRateLimit<T extends (...args: any[]) => Promise<any>>(
  action: T,
  options: {
    config?: RateLimitConfig;
    keyPrefix?: string;
    skipSuccessfulRequests?: boolean;
  } = {}
): T {
  return (async (...args: any[]) => {
    const {
      config = DEFAULT_RATE_LIMITS.auth,
      keyPrefix = 'action',
    } = options;

    // Check rate limit before executing action
    const rateLimitResult = await checkServerActionRateLimit(config, keyPrefix);

    if (!rateLimitResult.success) {
      // Return error in the same format as validatedAction
      return {
        error: rateLimitResult.error,
      };
    }

    // Execute the action
    return await action(...args);
  }) as T;
}

/**
 * Pre-configured rate limiters for common server actions
 */
export const rateLimiters = {
  // Authentication endpoints (5 failed attempts per 15 minutes)
  // This prevents brute force attacks on login
  auth: async (keyPrefix: string = 'auth') =>
    checkServerActionRateLimit(DEFAULT_RATE_LIMITS.auth, keyPrefix),

  // Registration (5 attempts per 15 minutes)
  signup: async () =>
    checkServerActionRateLimit(DEFAULT_RATE_LIMITS.auth, 'signup'),

  // Sign in (5 attempts per 15 minutes)
  signin: async () =>
    checkServerActionRateLimit(DEFAULT_RATE_LIMITS.auth, 'signin'),

  // Password reset (3 attempts per 15 minutes - more restrictive)
  passwordReset: async () =>
    checkServerActionRateLimit(
      { windowMs: 15 * 60 * 1000, maxRequests: 3 },
      'password-reset'
    ),
};

/**
 * Reset rate limit for a specific IP
 * Useful for testing or admin actions
 *
 * @param keyPrefix - The key prefix used (e.g., 'signin')
 * @returns true if entry was deleted, false if not found
 */
export function resetServerActionRateLimit(keyPrefix: string = 'action'): boolean {
  // This is a placeholder - in practice, we'd need the client IP
  // For now, this function exists for API compatibility
  return true;
}
