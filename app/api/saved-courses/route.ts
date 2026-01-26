import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { savedCourses } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

// Helper function to verify JWT and get user ID
async function getCurrentUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return null;
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    const { payload } = await jwtVerify(token, secret);

    return payload.userId as string;
  } catch (error) {
    console.error('Error verifying token:', error);
    return null;
  }
}

// GET /api/saved-courses - Check if a course is saved (in wishlist)
export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Check if course is saved
    const saved = await db
      .select()
      .from(savedCourses)
      .where(
        and(
          eq(savedCourses.userId, userId),
          eq(savedCourses.courseId, courseId)
        )
      )
      .limit(1);

    return NextResponse.json({
      isSaved: saved.length > 0,
    });
  } catch (error) {
    console.error('Error checking saved course:', error);
    return NextResponse.json(
      { error: 'Failed to check saved status' },
      { status: 500 }
    );
  }
}

// POST /api/saved-courses - Save a course to wishlist
export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { courseId } = body;

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(courseId)) {
      return NextResponse.json(
        { error: 'Invalid course ID format' },
        { status: 400 }
      );
    }

    // Check if already saved (unique constraint will handle this, but we give better feedback)
    const existing = await db
      .select()
      .from(savedCourses)
      .where(
        and(
          eq(savedCourses.userId, userId),
          eq(savedCourses.courseId, courseId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Course already saved to wishlist' },
        { status: 409 }
      );
    }

    // Save course to wishlist
    await db.insert(savedCourses).values({
      userId,
      courseId,
    });

    return NextResponse.json({
      success: true,
      message: 'Course saved to wishlist',
    });
  } catch (error) {
    console.error('Error saving course:', error);
    return NextResponse.json(
      { error: 'Failed to save course to wishlist' },
      { status: 500 }
    );
  }
}

// DELETE /api/saved-courses - Remove a course from wishlist
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Delete saved course
    await db
      .delete(savedCourses)
      .where(
        and(
          eq(savedCourses.userId, userId),
          eq(savedCourses.courseId, courseId)
        )
      );

    return NextResponse.json({
      success: true,
      message: 'Course removed from wishlist',
    });
  } catch (error) {
    console.error('Error removing saved course:', error);
    return NextResponse.json(
      { error: 'Failed to remove course from wishlist' },
      { status: 500 }
    );
  }
}
