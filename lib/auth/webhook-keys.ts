import { scrypt, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);

/**
 * Hash an API key using scrypt (same algorithm as password hashing)
 * This ensures that if the database is compromised, raw API keys are not exposed
 *
 * @param apiKey - The raw API key to hash
 * @returns The hashed API key with salt
 */
export async function hashApiKey(apiKey: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scryptAsync(apiKey, salt, 64)) as Buffer;
  return `${salt}.${derivedKey.toString('hex')}`;
}

/**
 * Verify an API key against a stored hash using timing-safe comparison
 * This prevents timing attacks that could reveal valid API keys
 *
 * @param apiKey - The raw API key to verify
 * @param storedHash - The stored hashed API key
 * @returns True if the API key is valid
 */
export async function verifyApiKey(apiKey: string, storedHash: string): Promise<boolean> {
  const [salt, keyHash] = storedHash.split('.');
  if (!salt || !keyHash) {
    return false;
  }

  const derivedKey = (await scryptAsync(apiKey, salt, 64)) as Buffer;
  const keyBuffer = Buffer.from(keyHash, 'hex');

  // Use timing-safe equal to prevent timing attacks
  return timingSafeEqual(derivedKey, keyBuffer);
}

/**
 * Generate a new API key with a prefix for easy identification
 *
 * @param prefix - Optional prefix (default: 'whk_' for webhook key)
 * @returns A new secure API key
 */
export function generateApiKey(prefix: string = 'whk_'): string {
  const randomBytesValue = randomBytes(32);
  return `${prefix}${randomBytesValue.toString('hex')}`;
}

/**
 * Extract API key from request headers
 * Supports both 'Authorization: Bearer <key>' and 'x-api-key: <key>' formats
 *
 * @param headers - Request headers
 * @returns The API key or null if not found
 */
export function extractApiKeyFromHeaders(headers: Headers): string | null {
  // Try Authorization header first (Bearer token)
  const authHeader = headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Try x-api-key header
  const apiKeyHeader = headers.get('x-api-key');
  if (apiKeyHeader) {
    return apiKeyHeader;
  }

  return null;
}
