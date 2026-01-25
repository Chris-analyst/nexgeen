import { SignJWT } from 'jose';

/**
 * Test utility to create an expired JWT token
 * This is ONLY for testing Feature #43 - Session timeout on inactivity
 */
export async function createExpiredJWT(userId: string = 'test-user-id') {
  const key = new TextEncoder().encode(process.env.AUTH_SECRET);

  // Create a JWT that expired 1 day ago
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const expiredToken = await new SignJWT({
    user: { id: userId },
    expires: yesterday.toISOString(), // Custom field (ignored by JWT verification)
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(yesterday) // Issued yesterday
    .setExpirationTime(yesterday) // Expires yesterday (THIS is what JWT verifies)
    .sign(key);

  return expiredToken;
}
