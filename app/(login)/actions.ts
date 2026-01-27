'use server';

import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import {
  User,
  users,
  activityLogs,
  type NewUser,
  type NewActivityLog,
} from '@/lib/db/schema';
import { comparePasswords, hashPassword, setSession, incrementTokenVersion } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getUser } from '@/lib/db/queries';
import {
  validatedAction,
  validatedActionWithUser
} from '@/lib/auth/middleware';
import {
  generateEmailVerificationToken,
  generateVerificationUrl,
  logVerificationEmail
} from '@/lib/auth/email-verification';
import { isValidRedirectUrl } from '@/lib/security/url-validation';
import { checkServerActionRateLimit } from '@/lib/auth/rate-limit-middleware';

async function logActivity(
  userId: string,
  action: string,
  entityType?: string,
  entityId?: string,
  metadata?: Record<string, any>
) {
  const newActivity: NewActivityLog = {
    userId,
    action,
    entityType: entityType || 'user',
    entityId: entityId || userId,
    metadata: metadata || {},
  };
  await db.insert(activityLogs).values(newActivity);
}

const signInSchema = z.object({
  email: z.string({ required_error: 'Email is required' }).min(1, 'Email is required').email('Invalid email address').min(3, 'Email must be at least 3 characters').max(255, 'Email is too long'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required').min(8, 'Password must be at least 8 characters').max(100, 'Password is too long')
});

export const signIn = validatedAction(signInSchema, async (data, formData) => {
  const { email, password } = data;

  // Feature #36: Rate limiting to prevent brute force attacks
  // Check rate limit BEFORE attempting authentication
  // Limit: 10 attempts per 15 minutes per IP address
  const rateLimitResult = await checkServerActionRateLimit(
    { windowMs: 15 * 60 * 1000, maxRequests: 10 }, // 10 requests per 15 minutes
    'signin'
  );

  if (!rateLimitResult.success) {
    return {
      error: rateLimitResult.error || 'Too many sign-in attempts. Please try again later.',
    };
  }

  // Extract and validate redirect URLs from formData if present
  // Priority: returnTo (user's intended destination) > redirect (middleware's protected route) > default
  const returnTo = formData.get('returnTo') as string | null;
  const redirectTo = formData.get('redirect') as string | null;

  // Validate redirect URLs to prevent open redirect attacks
  const safeReturnTo = isValidRedirectUrl(returnTo);
  const safeRedirectTo = isValidRedirectUrl(redirectTo);

  const [foundUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!foundUser) {
    return {
      error: 'Invalid email or password. Please try again.',
      email,
      password
    };
  }

  const isPasswordValid = await comparePasswords(
    password,
    foundUser.passwordHash
  );

  if (!isPasswordValid) {
    return {
      error: 'Invalid email or password. Please try again.',
      email,
      password
    };
  }

  // TWO-FACTOR AUTHENTICATION (2FA) HOOK
  // This is where 2FA verification would be integrated when enabled
  //
  // Implementation plan for future 2FA:
  // 1. Check if foundUser.twoFactorEnabled === true
  // 2. If true, redirect to 2FA verification page instead of continuing
  // 3. On 2FA page, prompt user for TOTP code from authenticator app
  // 4. Verify TOTP code using foundUser.totpSecret
  // 5. If TOTP fails, allow fallback with backup codes from foundUser.backupCodes
  // 6. Only call setSession() after successful 2FA verification
  //
  // Example code structure:
  // if (foundUser.twoFactorEnabled) {
  //   // Store user ID in temporary cookie for 2FA verification page
  //   // Redirect to /verify-2fa with totp code input
  //   return { requires2FA: true, userId: foundUser.id };
  // }
  //
  // The database schema already includes:
  // - totpSecret: varchar(255) - for storing TOTP secret key
  // - backupCodes: jsonb - for storing encrypted backup codes
  // - twoFactorEnabled: boolean - flag to enable/disable 2FA
  //
  // No changes needed to database - schema is 2FA-ready!

  // Session Fixation Prevention:
  // Explicitly delete any existing session cookie before creating a new one.
  // This ensures the session ID changes on login, preventing session fixation attacks
  // where an attacker sets a known session cookie before the user authenticates.
  (await cookies()).delete('session');

  // Feature #28: Increment token version to invalidate all existing sessions
  // This ensures that when a user logs in from a new device, all old sessions are invalidated
  const newTokenVersion = await incrementTokenVersion(foundUser.id!);
  foundUser.tokenVersion = newTokenVersion;

  await Promise.all([
    setSession(foundUser),
    logActivity(foundUser.id, 'SIGN_IN', 'user', foundUser.id)
  ]);

  // Redirect to safeReturnTo if present, otherwise safeRedirectTo, otherwise default to /dashboard
  // The returnTo/redirect parameters are validated and consumed (single-use)
  redirect(safeReturnTo || safeRedirectTo || '/dashboard');
});

const signUpSchema = z.object({
  email: z.string({ required_error: 'Email is required' }).min(1, 'Email is required').email('Invalid email address'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required').min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required').max(100).optional()
});

export const signUp = validatedAction(signUpSchema, async (data, formData) => {
  const { email, password, name } = data;

  // Extract and validate redirect URLs from formData if present
  // Priority: returnTo (user's intended destination) > redirect (middleware's protected route) > default
  const returnTo = formData.get('returnTo') as string | null;
  const redirectTo = formData.get('redirect') as string | null;

  // Validate redirect URLs to prevent open redirect attacks
  const safeReturnTo = isValidRedirectUrl(returnTo);
  const safeRedirectTo = isValidRedirectUrl(redirectTo);

  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingUser.length > 0) {
    return {
      error: 'User already exists. Please sign in.',
      email,
      password,
      name
    };
  }

  const passwordHash = await hashPassword(password);

  const newUser: NewUser = {
    email,
    passwordHash,
    name: name || email.split('@')[0],
    role: 'student',
    emailVerified: false
  };

  let createdUser;
  try {
    [createdUser] = await db.insert(users).values(newUser).returning();
  } catch (error: any) {
    // Handle concurrent registration attempts (race condition)
    // If two tabs submit simultaneously, one will hit the unique constraint
    if (error.code === '23505') {
      // Check if it's the email unique constraint violation
      if (error.message?.includes('users_email_unique') ||
          error.detail?.includes('email') ||
          error.table === 'users') {
        return {
          error: 'User already exists. Please sign in.',
          email,
          password,
          name
        };
      }
    }
    // Log other errors for debugging
    console.error('Registration error:', error);
    return {
      error: 'Failed to create user. Please try again.',
      email,
      password,
      name
    };
  }

  if (!createdUser) {
    return {
      error: 'Failed to create user. Please try again.',
      email,
      password,
      name
    };
  }

  // Generate email verification token and log to console
  const verificationToken = await generateEmailVerificationToken(
    createdUser.email,
    createdUser.id!
  );
  const verificationUrl = generateVerificationUrl(verificationToken);

  // Log the verification email (in production, this would send a real email)
  logVerificationEmail(createdUser.email, verificationUrl);

  // Session Fixation Prevention:
  // Explicitly delete any existing session cookie before creating a new one.
  // This ensures the session ID changes on registration, preventing session fixation attacks.
  (await cookies()).delete('session');

  await Promise.all([
    logActivity(createdUser.id, 'SIGN_UP', 'user', createdUser.id),
    setSession(createdUser)
  ]);

  // Add registration success parameter to redirect URL
  const baseUrl = safeReturnTo || safeRedirectTo || '/dashboard';
  const separator = baseUrl.includes('?') ? '&' : '?';
  const redirectUrl = `${baseUrl}${separator}registration=success`;

  redirect(redirectUrl);
});

export async function signOut() {
  const user = (await getUser()) as User;
  if (user) {
    await logActivity(user.id, 'SIGN_OUT', 'user', user.id);
  }
  (await cookies()).delete('session');

  // Set a flag to trigger client-side broadcast for multi-tab sync
  // This will be handled by the client component
  const response = redirect('/');
  return response;
}

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(100),
  newPassword: z.string().min(8).max(100),
  confirmPassword: z.string().min(8).max(100)
});

export const updatePassword = validatedActionWithUser(
  updatePasswordSchema,
  async (data, _, user) => {
    const { currentPassword, newPassword, confirmPassword } = data;

    const isPasswordValid = await comparePasswords(
      currentPassword,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return {
        currentPassword,
        newPassword,
        confirmPassword,
        error: 'Current password is incorrect.'
      };
    }

    if (currentPassword === newPassword) {
      return {
        currentPassword,
        newPassword,
        confirmPassword,
        error: 'New password must be different from the current password.'
      };
    }

    if (confirmPassword !== newPassword) {
      return {
        currentPassword,
        newPassword,
        confirmPassword,
        error: 'New password and confirmation password do not match.'
      };
    }

    const newPasswordHash = await hashPassword(newPassword);

    await Promise.all([
      db
        .update(users)
        .set({ passwordHash: newPasswordHash })
        .where(eq(users.id, user.id)),
      logActivity(user.id, 'UPDATE_PASSWORD', 'user', user.id)
    ]);

    return {
      success: 'Password updated successfully.'
    };
  }
);

const deleteAccountSchema = z.object({
  password: z.string().min(8).max(100)
});

export const deleteAccount = validatedActionWithUser(
  deleteAccountSchema,
  async (data, _, user) => {
    const { password } = data;

    const isPasswordValid = await comparePasswords(password, user.passwordHash);
    if (!isPasswordValid) {
      return {
        password,
        error: 'Incorrect password. Account deletion failed.'
      };
    }

    await logActivity(user.id, 'DELETE_ACCOUNT', 'user', user.id);

    // Hard delete - this will cascade to all related records:
    // - enrollments (via onDelete: 'cascade')
    // - lessonProgress (via onDelete: 'cascade')
    // - candidateProfiles (via onDelete: 'cascade')
    // - applications (via onDelete: 'cascade')
    // - consultations (via onDelete: 'cascade')
    // - orders (via onDelete: 'cascade')
    // - certificates (via onDelete: 'cascade')
    // - successTokens (via onDelete: 'cascade')
    // - savedCandidates (via onDelete: 'cascade')
    // - activityLogs (via onDelete: 'cascade')
    await db
      .delete(users)
      .where(eq(users.id, user.id));

    (await cookies()).delete('session');
    redirect('/');
  }
);

const updateAccountSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address')
});

export const updateAccount = validatedActionWithUser(
  updateAccountSchema,
  async (data, formData, user) => {
    const { name, email } = data;

    // Handle avatar upload if present
    const avatarFile = (formData as FormData).get('avatar') as File | null;
    let avatarUrl = user.avatarUrl;

    if (avatarFile && avatarFile.size > 0) {
      const { uploadAvatar } = await import('@/lib/utils/file-upload');
      const uploadResult = await uploadAvatar(avatarFile);

      if (!uploadResult.success) {
        return {
          error: uploadResult.error || 'Failed to upload avatar'
        };
      }

      avatarUrl = uploadResult.url || null;
    }

    await Promise.all([
      db.update(users)
        .set({
          name,
          email,
          avatarUrl,
          updatedAt: new Date()
        })
        .where(eq(users.id, user.id)),
      logActivity(user.id, 'UPDATE_ACCOUNT', 'user', user.id, {
        updatedFields: ['name', 'email', avatarUrl ? 'avatarUrl' : null].filter(Boolean)
      })
    ]);

    return {
      name,
      success: 'Account updated successfully.',
      avatarUrl
    };
  }
);
