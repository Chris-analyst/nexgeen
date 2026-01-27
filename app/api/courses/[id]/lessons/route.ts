import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons } from '@/lib/db/schema';
import { eq, asc } from 'drizzle-orm';

/**
 * GET /api/courses/[id]/lessons
 *
 * Returns all lessons for a specific course, ordered by orderIndex.
 * Used for curriculum editing.
 *
 * Feature #70: Course and lesson order persists
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid course ID format' },
        { status: 400 }
      );
    }

    // Get lessons for this course, ordered by orderIndex
    const courseLessons = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        content: lessons.content,
        videoUrl: lessons.videoUrl,
        durationMinutes: lessons.durationMinutes,
        orderIndex: lessons.orderIndex,
        resources: lessons.resources,
        moduleId: lessons.moduleId,
      })
      .from(lessons)
      .where(eq(lessons.courseId, id))
      .orderBy(asc(lessons.orderIndex));

    return NextResponse.json(
      courseLessons.map((lesson) => ({
        id: String(lesson.id),
        title: String(lesson.title),
        content: String(lesson.content),
        videoUrl: lesson.videoUrl,
        durationMinutes: Number(lesson.durationMinutes),
        orderIndex: Number(lesson.orderIndex),
        resources: lesson.resources,
        moduleId: lesson.moduleId ? String(lesson.moduleId) : null,
      }))
    );
  } catch (error) {
    console.error('Error fetching lessons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lessons' },
      { status: 500 }
    );
  }
}
