/**
 * URL Validation Utilities
 *
 * Provides security functions to prevent:
 * - Open Redirect attacks
 * - XSS via URL parameters
 * - SQL injection (via parameterized queries in Drizzle ORM)
 */

/**
 * Validates that a URL is safe to redirect to.
 * Only allows relative URLs starting with '/' to prevent open redirect attacks.
 *
 * @param url - The URL to validate
 * @returns The validated URL if safe, null otherwise
 *
 * @example
 * isValidRedirectUrl('/dashboard') // returns '/dashboard'
 * isValidRedirectUrl('http://evil.com') // returns null
 * isValidRedirectUrl('//evil.com') // returns null (protocol-relative URL)
 */
export function isValidRedirectUrl(url: string | null): string | null {
  if (!url) {
    return null;
  }

  // Trim whitespace
  const trimmedUrl = url.trim();

  // Must start with '/' to ensure it's a relative URL
  if (!trimmedUrl.startsWith('/')) {
    return null;
  }

  // Block protocol-relative URLs (//evil.com)
  if (trimmedUrl.startsWith('//')) {
    return null;
  }

  // Block URLs with newlines or other control characters
  if (/[\r\n\u0000-\u001F\u007F-\u009F]/.test(trimmedUrl)) {
    return null;
  }

  // Block URLs attempting to use javascript: or data: protocols
  // (even though they shouldn't start with /, this is defense in depth)
  if (/^(javascript|data|vbscript):/i.test(trimmedUrl)) {
    return null;
  }

  // Ensure URL is valid UTF-8
  try {
    decodeURIComponent(trimmedUrl);
  } catch {
    return null;
  }

  return trimmedUrl;
}

/**
 * Sanitizes a URL parameter to prevent XSS attacks.
 * Removes any potentially dangerous characters.
 *
 * @param param - The parameter to sanitize
 * @returns The sanitized parameter or null if invalid
 *
 * @example
 * sanitizeUrlParam('<script>alert("xss")</script>') // returns null (contains script tags)
 * sanitizeUrlParam('hello-world') // returns 'hello-world'
 */
export function sanitizeUrlParam(param: string | null): string | null {
  if (!param) {
    return null;
  }

  // Trim whitespace
  const sanitized = param.trim();

  // Block script tags and common XSS patterns
  const xssPatterns = [
    /<script[^>]*>/i,
    /<\/script>/i,
    /javascript:/i,
    /onerror=/i,
    /onload=/i,
    /onclick=/i,
    /onmouseover=/i,
    /<iframe/i,
    /<embed/i,
    /<object/i,
  ];

  for (const pattern of xssPatterns) {
    if (pattern.test(sanitized)) {
      return null;
    }
  }

  // Block control characters
  if (/[\r\n\u0000-\u001F\u007F-\u009F]/.test(sanitized)) {
    return null;
  }

  // Limit length to prevent DOS attacks
  if (sanitized.length > 500) {
    return null;
  }

  return sanitized;
}

/**
 * Validates multiple URL parameters at once.
 *
 * @param params - Object containing URL parameters
 * @returns Object with sanitized parameters
 *
 * @example
 * const params = { redirect: '/dashboard', id: '123' };
 * const sanitized = sanitizeUrlParams(params);
 */
export function sanitizeUrlParams(params: Record<string, string | null>): Record<string, string | null> {
  const sanitized: Record<string, string | null> = {};

  for (const [key, value] of Object.entries(params)) {
    if (key === 'redirect' || key === 'returnTo' || key === 'return_to') {
      // Special validation for redirect URLs
      sanitized[key] = isValidRedirectUrl(value);
    } else {
      // Standard sanitization for other parameters
      sanitized[key] = sanitizeUrlParam(value);
    }
  }

  return sanitized;
}

/**
 * Checks if a URL is an internal URL (same origin).
 *
 * @param url - The URL to check
 * @returns true if the URL is internal, false otherwise
 */
export function isInternalUrl(url: string): boolean {
  try {
    // If it starts with /, it's relative and therefore internal
    if (url.startsWith('/')) {
      return true;
    }

    // Parse absolute URLs
    const parsed = new URL(url, window.location.origin);

    // Check if the origin matches
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Encodes a URL parameter to prevent injection attacks.
 * Use this when constructing URLs with user-provided data.
 *
 * @param param - The parameter to encode
 * @returns The encoded parameter
 */
export function encodeUrlParam(param: string): string {
  return encodeURIComponent(param).replace(/'/g, '%27').replace(/"/g, '%22');
}

/**
 * Decodes a URL parameter safely.
 *
 * @param param - The parameter to decode
 * @returns The decoded parameter or null if invalid
 */
export function decodeUrlParam(param: string): string | null {
  try {
    const decoded = decodeURIComponent(param);
    // Re-check for XSS patterns after decoding
    return sanitizeUrlParam(decoded);
  } catch {
    return null;
  }
}
