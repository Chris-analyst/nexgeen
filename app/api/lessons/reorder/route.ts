import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/session';

/**
 * PUT /api/lessons/reorder
 *
 * Reorders lessons within a course.
 * Expects body: { courseId: string, lessonOrders: Array<{id: string, orderIndex: number}> }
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
    const { courseId, lessonOrders } = body;

    // Validate input
    if (!courseId || !Array.isArray(lessonOrders)) {
      return NextResponse.json(
        { error: 'Invalid request body. Expected courseId and lessonOrders array.' },
        { status: 400 }
      );
    }

    // Validate each lesson order entry
    for (const item of lessonOrders) {
      if (!item.id || typeof item.orderIndex !== 'number') {
        return NextResponse.json(
          { error: 'Invalid lesson order entry. Each must have id and orderIndex.' },
          { status: 400 }
        );
      }
    }

    // Update order for each lesson
    // Use a transaction to ensure all updates succeed or fail together
    await db.transaction(async (tx) => {
      for (const item of lessonOrders) {
        await tx
          .update(lessons)
          .set({ orderIndex: item.orderIndex })
          .where(
            and(
              eq(lessons.id, item.id),
              eq(lessons.courseId, courseId)
            )
          );
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Lessons reordered successfully',
      lessonOrders
    });
  } catch (error) {
    console.error('Error reordering lessons:', error);
    return NextResponse.json(
      { error: 'Failed to reorder lessons' },
      { status: 500 }
    );
  }
}
