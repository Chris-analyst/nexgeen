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
  user: {
    id: string;
    role: string;
    tokenVersion?: number; // Feature #28: Token version for concurrent login handling
  };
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

  const sessionData = payload as SessionData;

  // Feature #28: Validate token version to invalidate old sessions
  // If token includes tokenVersion, verify it matches the current version in database
  if (sessionData.user?.tokenVersion !== undefined) {
    try {
      const { db } = await import('@/lib/db/drizzle');
      const { users } = await import('@/lib/db/schema');
      const { eq } = await import('drizzle-orm');

      const [user] = await db
        .select({ tokenVersion: users.tokenVersion })
        .from(users)
        .where(eq(users.id, sessionData.user.id))
        .limit(1);

      // If user not found or token version doesn't match, token is invalid
      if (!user || user.tokenVersion !== sessionData.user.tokenVersion) {
        throw new Error('Token version mismatch - session invalidated by new login');
      }
    } catch (error) {
      // Re-throw with clearer message
      throw new Error('Session invalidated: You have logged in from another device');
    }
  }

  return sessionData;
}

export async function getSession() {
  const session = (await cookies()).get('session')?.value;
  if (!session) return null;
  return await verifyToken(session);
}

/**
 * Check if the current user has admin role
 * @returns true if user is admin, false otherwise
 */
export async function isAdmin(): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  return session.user.role === 'admin';
}

/**
 * Check if the current user has student role
 * @returns true if user is student, false otherwise
 */
export async function isStudent(): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  return session.user.role === 'student';
}

/**
 * Check if the current user has public role
 * @returns true if user is public, false otherwise
 */
export async function isPublic(): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  return session.user.role === 'public';
}

/**
 * Get the current user's role
 * @returns the user's role or null if not authenticated
 */
export async function getUserRole(): Promise<string | null> {
  const session = await getSession();
  if (!session) return null;
  return session.user.role;
}

export async function setSession(user: NewUser) {
  const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session: SessionData = {
    user: {
      id: user.id!,
      role: user.role!,
      tokenVersion: user.tokenVersion ?? 1, // Feature #28: Include token version
    },
    expires: expiresInSevenDays.toISOString(),
  };
  const encryptedSession = await signToken(session);
  (await cookies()).set('session', encryptedSession, {
    expires: expiresInSevenDays,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
}

/**
 * Feature #28: Increment user's token version to invalidate all existing sessions
 * This should be called when a user logs in from a new device
 * @param userId - The user's ID
 * @returns The new token version
 */
export async function incrementTokenVersion(userId: string): Promise<number> {
  const { db } = await import('@/lib/db/drizzle');
  const { users } = await import('@/lib/db/schema');
  const { eq, sql } = await import('drizzle-orm');

  // Increment token version and return the new value
  const [user] = await db
    .select({ tokenVersion: users.tokenVersion })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new Error('User not found');
  }

  const newVersion = (user.tokenVersion ?? 1) + 1;

  await db
    .update(users)
    .set({ tokenVersion: newVersion })
    .where(eq(users.id, userId));

  return newVersion;
}


/**
 * Check if session token should be refreshed (within 24 hours of expiry)
 * and return a new token if needed.
 *
 * This function is designed to work with the middleware's request/response API.
 *
 * @param token - The current session token
 * @returns {object} - { shouldRefresh: boolean, newToken?: string, error?: string }
 */
export async function shouldRefreshSession(token: string) {
  const fs = await import('fs/promises');
  const logFile = '/tmp/refresh-debug.log';

  const log = async (msg: string) => {
    const timestamp = new Date().toISOString();
    await fs.appendFile(logFile, `${timestamp} - ${msg}\n`).catch(() => {});
    console.log(msg); // Still log to console
  };

  try {
    await log('[shouldRefreshSession] Starting check...');
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });

    // Type the JWT payload to include user property
    type JWTPayload = {
      user?: {
        id: string;
        role: string;
      };
      exp?: number;
      iat?: number;
    };
    const typedPayload = payload as JWTPayload;

    // Check if token has expiration time
    if (!typedPayload.exp) {
      await log('[shouldRefreshSession] No expiration in token');
      return { shouldRefresh: false };
    }

    // Calculate time until expiration in seconds
    const now = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = typedPayload.exp - now;
    const REFRESH_THRESHOLD = 24 * 60 * 60; // 24 hours in seconds

    await log(`[shouldRefreshSession] secondsUntilExpiry: ${secondsUntilExpiry}, threshold: ${REFRESH_THRESHOLD}`);
    await log(`[shouldRefreshSession] Token expires at: ${new Date(typedPayload.exp * 1000).toISOString()}`);
    await log(`[shouldRefreshSession] Current time: ${new Date(now * 1000).toISOString()}`);

    // If token expires within 24 hours (86400 seconds), it should be refreshed
    if (secondsUntilExpiry <= REFRESH_THRESHOLD && secondsUntilExpiry > 0) {
      // Token is valid but will expire soon - should refresh
      await log('[shouldRefreshSession] Returning shouldRefresh=true');
      return {
        shouldRefresh: true,
        userId: typedPayload.user?.id
      };
    }

    await log('[shouldRefreshSession] Returning shouldRefresh=false (not within threshold)');
    return { shouldRefresh: false };
  } catch (error) {
    // Token is invalid or expired - don't refresh
    await log(`[shouldRefreshSession] Error: ${error}`);
    return { shouldRefresh: false, error: 'Token invalid' };
  }
}

/**
 * Create a new session token for the given user
 * This is used by the middleware to refresh sessions
 */
export async function createNewSessionToken(userId: string): Promise<string | null> {
  const fs = await import('fs/promises');
  const logFile = '/tmp/create-token-debug.log';
  const log = async (msg: string) => {
    const timestamp = new Date().toISOString();
    await fs.appendFile(logFile, `${timestamp} - ${msg}\n`).catch(() => {});
    console.log('[createNewSessionToken]', msg);
  };

  try {
    await log(`Creating new token for userId: ${userId}`);
    // Get user from database
    const { db } = await import('@/lib/db/drizzle');
    const { users } = await import('@/lib/db/schema');
    const { eq } = await import('drizzle-orm');
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user) {
      await log('User not found in database');
      return null;
    }

    // Create new session with fresh 7-day expiration
    const expiresInSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session: SessionData = {
      user: {
        id: user.id!,
        role: user.role!,
        tokenVersion: user.tokenVersion ?? 1, // Feature #28: Include current token version
      },
      expires: expiresInSevenDays.toISOString(),
    };

    await log(`Creating new token, expires at: ${expiresInSevenDays.toISOString()}`);
    const token = await signToken(session);
    await log(`New token created successfully, length: ${token.length}`);
    return token;
  } catch (error) {
    await log(`Error creating new session token: ${error}`);
    return null;
  }
}
