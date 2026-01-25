import { compare, hash } from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NewUser } from '@/lib/db/schema';

const key = new TextEncoder().encode(process.env.AUTH_SECRET);
const SALT_ROUNDS = 10;

export async function hashPassword(password: string) {
  return hash(password, SALT_ROUNDS);
}

export async function comparePasswords(
  plainTextPassword: string,
  hashedPassword: string
) {
  return compare(plainTextPassword, hashedPassword);
}

type SessionData = {
  user: { id: string };
  expires: string;
};

export async function signToken(payload: SessionData) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7 days')
    .sign(key);
}

export async function verifyToken(input: string) {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload as SessionData;
}

export async function getSession() {
  const session = (await cookies()).get('session')?.value;
  if (!session) return null;
  return await verifyToken(session);
}

export async function setSession(user: NewUser) {
  const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session: SessionData = {
    user: { id: user.id! },
    expires: expiresInSevenDays.toISOString(),
  };
  const encryptedSession = await signToken(session);
  (await cookies()).set('session', encryptedSession, {
    expires: expiresInSevenDays,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });
}

/**
 * Check if session token should be refreshed (within 24 hours of expiry)
 * and refresh it if needed.
 *
 * @returns {boolean} - true if session was refreshed, false otherwise
 */
export async function refreshSessionIfNeeded(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });

    // Check if token has expiration time
    if (!payload.exp) {
      return false;
    }

    // Calculate time until expiration in seconds
    const now = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = payload.exp - now;

    // If token expires within 24 hours (86400 seconds), refresh it
    const REFRESH_THRESHOLD = 24 * 60 * 60; // 24 hours in seconds

    if (secondsUntilExpiry <= REFRESH_THRESHOLD && secondsUntilExpiry > 0) {
      // Token is valid but will expire soon - refresh it
      const userId = payload.user?.id;
      if (!userId) {
        return false;
      }

      // Get user from database
      const { db } = await import('@/lib/db/drizzle');
      const { users, eq } = await import('@/lib/db/schema');
      const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

      if (!user) {
        return false;
      }

      // Create new session with fresh 7-day expiration
      await setSession(user);
      return true;
    }

    return false;
  } catch (error) {
    // Token is invalid or expired - don't refresh
    return false;
  }
}
