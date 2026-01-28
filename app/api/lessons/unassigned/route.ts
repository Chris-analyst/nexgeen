import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons, courses } from '@/lib/db/schema';
import { eq, and, notInArray } from 'drizzle-orm';

/**
 * GET /api/lessons/unassigned?courseId={courseId}
 *
 * Returns all lessons that are NOT already assigned to the specified course.
 * Used for the "Add Existing Lessons" multi-select modal.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    // Validation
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

    // Verify course exists
    const course = await db
      .select()
      .from(courses)
      .where(eq(courses.id, courseId))
      .limit(1);

    if (course.length === 0) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Get all lessons already in this course
    const existingLessons = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.courseId, courseId));

    const existingLessonIds = existingLessons.map((l) => String(l.id));

    // Get all lessons NOT in this course
    const unassignedLessons = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        content: lessons.content,
        videoUrl: lessons.videoUrl,
        durationMinutes: lessons.durationMinutes,
        orderIndex: lessons.orderIndex,
        courseId: lessons.courseId,
        courseTitle: courses.title,
      })
      .from(lessons)
      .innerJoin(courses, eq(lessons.courseId, courses.id))
      .where(
        existingLessonIds.length > 0
          ? notInArray(lessons.id, existingLessonIds)
          : undefined // Skip notInArray if no existing lessons
      )
      .orderBy(lessons.createdAt);

    return NextResponse.json(
      unassignedLessons.map((lesson) => ({
        id: String(lesson.id),
        title: String(lesson.title),
        content: lesson.content,
        videoUrl: lesson.videoUrl,
        durationMinutes: Number(lesson.durationMinutes),
        orderIndex: Number(lesson.orderIndex),
        courseId: String(lesson.courseId),
        courseTitle: String(lesson.courseTitle),
      }))
    );
  } catch (error) {
    console.error('Error fetching unassigned lessons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch unassigned lessons' },
      { status: 500 }
    );
  }
}
