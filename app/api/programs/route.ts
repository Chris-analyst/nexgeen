import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { verifyToken } from '@/lib/auth/session';
import { eq, and, desc } from 'drizzle-orm';
import { createHash } from 'crypto';
import { rateLimiters } from '@/lib/api/rate-limiter';
import { handleDatabaseError } from '@/lib/db/error-handler';

export async function GET(request: NextRequest) {
  // Apply rate limiting (100 requests per 15 minutes for public endpoints)
  return rateLimiters.public(request, async () => {
    try {
      // Feature #235: Sort programs by createdAt DESC (newest first)
      // PostgreSQL timestamps are stored in UTC, ensuring correct ordering across timezone boundaries
      const allPrograms = await db.query.programs.findMany({
        orderBy: [desc(programs.createdAt)],
      });

      // Feature #265: Add HTTP caching headers for better performance under load
      // Cache for 60 seconds (stale-while-revalidate allows serving stale content in background)
      const response = NextResponse.json(allPrograms);
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      response.headers.set('CDN-Cache-Control', 'public, s-maxage=60');
      return response;
    } catch (error) {
      console.error('Failed to fetch programs:', error);

      // Feature #107: Handle database connection errors gracefully
      const dbError = handleDatabaseError(error);
      if (dbError.isConnectionError) {
        return NextResponse.json(
          {
            error: dbError.userMessage,
            retryable: dbError.shouldRetry,
          },
          { status: dbError.statusCode }
        );
      }

      return NextResponse.json(
        { error: 'Failed to fetch programs' },
        { status: 500 }
      );
    }
  });
}

/**
 * Generate idempotency key from request body
 * This ensures that identical requests produce the same key
 */
function generateIdempotencyKey(body: any): string {
  const bodyString = JSON.stringify(body);
  return createHash('sha256').update(bodyString).digest('hex');
}

export async function POST(request: NextRequest) {
  // Apply rate limiting (200 requests per minute for admin endpoints)
  return rateLimiters.admin(request, async () => {
    try {
      // Verify authentication - must be admin
      const sessionCookie = request.cookies.get('session');
      if (!sessionCookie) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        );
      }

    const payload = await verifyToken(sessionCookie.value);
    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate required fields
    if (!body.title || !body.description || !body.type) {
      return NextResponse.json(
        { error: 'Missing required fields: title, description, type' },
        { status: 400 }
      );
    }

    // Validate program type
    const validTypes = ['self_paced', 'instructor_led', 'both'];
    if (!validTypes.includes(body.type)) {
      return NextResponse.json(
        { error: `Invalid type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate numeric fields (prices)
    const selfPacedPrice = parseFloat(body.selfPacedPrice || '0');
    const instructorLedPrice = parseFloat(body.instructorLedPrice || '0');

    if (isNaN(selfPacedPrice) || selfPacedPrice < 0 || selfPacedPrice > 999999.99) {
      return NextResponse.json(
        { error: 'Self-paced price must be between $0 and $999,999.99' },
        { status: 400 }
      );
    }

    if (isNaN(instructorLedPrice) || instructorLedPrice < 0 || instructorLedPrice > 999999.99) {
      return NextResponse.json(
        { error: 'Instructor-led price must be between $0 and $999,999.99' },
        { status: 400 }
      );
    }

    // Generate idempotency key from request body
    const idempotencyKey = generateIdempotencyKey(body);

    // Check if a program with this exact data already exists (idempotency check)
    // We look for programs with the same title and type created within the last 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const [existingProgram] = await db
      .select()
      .from(programs)
      .where(
        and(
          eq(programs.title, body.title),
          eq(programs.type, body.type)
        )
      )
      .limit(1);

    // If program exists and was created recently, it's likely a duplicate request
    if (existingProgram) {
      const createdAt = new Date(existingProgram.createdAt || 0);
      if (createdAt > fiveMinutesAgo) {
        // Program was just created - return it (idempotent response)
        console.log('[Idempotency] Returning existing program:', existingProgram.id);
        return NextResponse.json(existingProgram, { status: 200 });
      }
    }

    // No recent duplicate found - create new program
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: body.title,
        description: body.description,
        thumbnailUrl: body.thumbnailUrl || null,
        selfPacedPrice: selfPacedPrice.toString(),
        instructorLedPrice: instructorLedPrice.toString(),
        type: body.type,
        isFeatured: body.isFeatured || false,
        isPublished: body.isPublished || false,
        whatsIncluded: body.whatsIncluded || [],
      })
      .returning();

    console.log('[API] Program created:', newProgram.id);
    return NextResponse.json(newProgram, { status: 201 });
    } catch (error) {
      console.error('Failed to create program:', error);

      // Feature #107: Handle database connection errors gracefully
      const dbError = handleDatabaseError(error);
      if (dbError.isConnectionError) {
        return NextResponse.json(
          {
            error: dbError.userMessage,
            retryable: dbError.shouldRetry,
          },
          { status: dbError.statusCode }
        );
      }

      // Handle unique constraint violations
      if (error instanceof Object && 'code' in error && error.code === '23505') {
        return NextResponse.json(
          { error: 'A program with this title already exists' },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to create program' },
        { status: 500 }
      );
    }
  });
}
