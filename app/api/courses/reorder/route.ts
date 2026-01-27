import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/session';

/**
 * PUT /api/courses/reorder
 *
 * Reorders courses within a program.
 * Expects body: { programId: string, courseOrders: Array<{id: string, orderIndex: number}> }
 *
 * Feature #70: Course and lesson order persists
 */
export async function PUT(request: NextRequest) {
  try {
    // Verify admin authentication
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(sessionCookie.value);
    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden. Admin access required.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { programId, courseOrders } = body;

    // Validate input
    if (!programId || !Array.isArray(courseOrders)) {
      return NextResponse.json(
        { error: 'Invalid request body. Expected programId and courseOrders array.' },
        { status: 400 }
      );
    }

    // Validate each course order entry
    for (const item of courseOrders) {
      if (!item.id || typeof item.orderIndex !== 'number') {
        return NextResponse.json(
          { error: 'Invalid course order entry. Each must have id and orderIndex.' },
          { status: 400 }
        );
      }
    }

    // Update order for each course
    // Use a transaction to ensure all updates succeed or fail together
    await db.transaction(async (tx) => {
      for (const item of courseOrders) {
        await tx
          .update(courses)
          .set({ orderIndex: item.orderIndex })
          .where(
            and(
              eq(courses.id, item.id),
              eq(courses.programId, programId)
            )
          );
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Courses reordered successfully',
      courseOrders
    });
  } catch (error) {
    console.error('Error reordering courses:', error);
    return NextResponse.json(
      { error: 'Failed to reorder courses' },
      { status: 500 }
    );
  }
}
