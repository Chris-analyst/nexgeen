import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons, courses } from '@/lib/db/schema';
import { eq, asc, max } from 'drizzle-orm';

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

/**
 * POST /api/courses/[id]/lessons
 *
 * Creates a new lesson for a course.
 * Used by admin curriculum builder.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const body = await request.json();
    const { title, content, videoUrl, durationMinutes } = body;

    // Validation
    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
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

    // Get the next order index for this course
    const maxOrderResult = await db
      .select({ maxOrder: max(lessons.orderIndex) })
      .from(lessons)
      .where(eq(lessons.courseId, courseId));

    const nextOrderIndex = (maxOrderResult[0]?.maxOrder ?? -1) + 1;

    // Create the lesson
    const [newLesson] = await db
      .insert(lessons)
      .values({
        courseId,
        title: title.trim(),
        content: content?.trim() || null,
        videoUrl: videoUrl?.trim() || null,
        durationMinutes: durationMinutes || null,
        orderIndex: nextOrderIndex,
      })
      .returning();

    return NextResponse.json({
      id: String(newLesson.id),
      title: String(newLesson.title),
      content: newLesson.content,
      videoUrl: newLesson.videoUrl,
      durationMinutes: newLesson.durationMinutes,
      orderIndex: Number(newLesson.orderIndex),
      courseId: String(courseId),
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating lesson:', error);
    return NextResponse.json(
      { error: 'Failed to create lesson' },
      { status: 500 }
    );
  }
}
