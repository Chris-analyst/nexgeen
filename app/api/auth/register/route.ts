import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { users, type NewUser } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { generateEmailVerificationToken, generateVerificationUrl, logVerificationEmail } from '@/lib/auth/email-verification';
import { rateLimiters } from '@/lib/api/rate-limiter';
import { handleCORSPreflight, validateCORS, withCORS } from '@/lib/api/cors';

// Zod schema for server-side validation (defense in depth)
const registerSchema = z.object({
  email: z.string({ required_error: 'Email is required' })
    .min(1, 'Email is required')
    .email('Invalid email address')
    .min(3, 'Email must be at least 3 characters')
    .max(255, 'Email is too long'),
  password: z.string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password is too long'),
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name is too long')
    .optional()
});

// Handle preflight OPTIONS request for CORS
export async function OPTIONS(request: NextRequest) {
  return handleCORSPreflight(request);
}

export async function POST(request: NextRequest) {
  // Validate CORS before processing
  const corsError = validateCORS(request);
  if (corsError) {
    return corsError;
  }

  // Apply rate limiting (5 requests per 15 minutes)
  return rateLimiters.auth(request, async () => {
    try {
      // Parse request body
      const body = await request.json();

    // Validate input against schema (server-side validation - defense in depth)
    const validationResult = registerSchema.safeParse(body);

    if (!validationResult.success) {
      // Return 400 Bad Request with validation errors
      const errors = validationResult.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));

      const response = NextResponse.json(
        {
          error: 'Validation failed',
          details: errors
        },
        { status: 400 }
      );
      return withCORS(response, request);
    }

    const { email, password, name } = validationResult.data;

    // Check if user already exists (uniqueness validation)
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      const response = NextResponse.json(
        {
          error: 'User already exists',
          message: 'A user with this email already exists. Please sign in.'
        },
        { status: 400 }
      );
      return withCORS(response, request);
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create new user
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
      if (error.code === '23505') {
        const response = NextResponse.json(
          {
            error: 'User already exists',
            message: 'A user with this email already exists. Please sign in.'
          },
          { status: 400 }
        );
        return withCORS(response, request);
      }
      throw error;
    }

    if (!createdUser) {
      const response = NextResponse.json(
        {
          error: 'Failed to create user',
          message: 'An error occurred while creating your account. Please try again.'
        },
        { status: 500 }
      );
      return withCORS(response, request);
    }

    // Generate email verification token and log to console
    const verificationToken = await generateEmailVerificationToken(
      createdUser.email,
      createdUser.id!
    );
    const verificationUrl = generateVerificationUrl(verificationToken);

    // Log the verification email (in production, this would send a real email)
    logVerificationEmail(createdUser.email, verificationUrl);

    // Return success response (exclude sensitive data)
    const response = NextResponse.json(
      {
        success: true,
        message: 'User registered successfully',
        user: {
          id: createdUser.id,
          email: createdUser.email,
          name: createdUser.name,
          role: createdUser.role,
          emailVerified: createdUser.emailVerified
        }
      },
      { status: 201 }
    );
    return withCORS(response, request);

  } catch (error) {
    console.error('Registration API error:', error);
    const response = NextResponse.json(
      {
        error: 'Internal server error',
        message: 'An unexpected error occurred. Please try again later.'
      },
      { status: 500 }
    );
    return withCORS(response, request);
  }
  });
}
