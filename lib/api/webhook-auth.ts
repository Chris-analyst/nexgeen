import { NextRequest, NextResponse } from 'next/server';
import { verifyApiKey, extractApiKeyFromHeaders } from '@/lib/auth/webhook-keys';

/**
 * Webhook API key configuration
 * In production, these would be stored in the database
 * For now, we use environment variables for simplicity
 */
const WEBHOOK_API_KEYS = {
  stripe: process.env.STRIPE_WEBHOOK_API_KEY_HASH,
  // Add other webhook providers here
  // github: process.env.GITHUB_WEBHOOK_API_KEY_HASH,
};

/**
 * Authenticate a webhook request using API key
 * Returns null if authentication fails, or the provider name if successful
 *
 * @param request - The incoming request
 * @returns Provider name or null
 */
export async function authenticateWebhook(request: NextRequest): Promise<string | null> {
  // Extract API key from headers
  const apiKey = extractApiKeyFromHeaders(request.headers);

  if (!apiKey) {
    console.error('Webhook request missing API key');
    return null;
  }

  // Check against all known webhook providers
  for (const [provider, hashedKey] of Object.entries(WEBHOOK_API_KEYS)) {
    if (!hashedKey) {
      console.warn(`Webhook API key not configured for provider: ${provider}`);
      continue;
    }

    const isValid = await verifyApiKey(apiKey, hashedKey);
    if (isValid) {
      return provider;
    }
  }

  console.error('Invalid webhook API key provided');
  return null;
}

/**
 * Middleware to protect webhook endpoints with API key authentication
 * Use this in webhook route handlers before processing the webhook
 *
 * @param request - The incoming request
 * @returns NextResponse if auth fails, null if auth succeeds
 */
export async function requireWebhookAuth(request: NextRequest): Promise<NextResponse | null> {
  const provider = await authenticateWebhook(request);

  if (!provider) {
    return NextResponse.json(
      { error: 'Unauthorized: Invalid or missing API key' },
      { status: 401 }
    );
  }

  // Authentication successful
  return null;
}

/**
 * Generate a new API key for webhook authentication
 * This should be run once during setup and the key stored securely
 *
 * @returns Object containing the raw key (for display) and hashed key (for storage)
 */
export async function generateWebhookApiKey() {
  const { hashApiKey, generateApiKey } = await import('@/lib/auth/webhook-keys');

  const rawKey = generateApiKey('whk_');
  const hashedKey = await hashApiKey(rawKey);

  return {
    rawKey,    // Store this in .env file (e.g., STRIPE_WEBHOOK_API_KEY)
    hashedKey, // Store this in database or .env file (e.g., STRIPE_WEBHOOK_API_KEY_HASH)
  };
}
