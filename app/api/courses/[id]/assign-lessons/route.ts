import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons, courses } from '@/lib/db/schema';
import { eq, and, max } from 'drizzle-orm';

/**
 * POST /api/courses/[id]/assign-lessons
 *
 * Assigns multiple existing lessons to a course.
 * Body: { lessonIds: string[] }
 *
 * Each lesson will be duplicated and assigned to the target course
 * with proper order_index handling.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const body = await request.json();
    const { lessonIds } = body;

    // Validation
    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }

    if (!lessonIds || !Array.isArray(lessonIds) || lessonIds.length === 0) {
      return NextResponse.json(
        { error: 'Lesson IDs array is required' },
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

    for (const lessonId of lessonIds) {
      if (!uuidRegex.test(lessonId)) {
        return NextResponse.json(
          { error: `Invalid lesson ID format: ${lessonId}` },
          { status: 400 }
        );
      }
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

    let nextOrderIndex = (maxOrderResult[0]?.maxOrder ?? -1) + 1;

    // Fetch all source lessons
    const sourceLessons = await db
      .select()
      .from(lessons)
      .where(and(...lessonIds.map((id) => eq(lessons.id, id)));

    if (sourceLessons.length === 0) {
      return NextResponse.json(
        { error: 'No lessons found with provided IDs' },
        { status: 404 }
      );
    }

    // Duplicate and assign each lesson to the target course
    const assignedLessons = [];

    for (const sourceLesson of sourceLessons) {
      // Create a copy of the lesson for the target course
      const [newLesson] = await db
        .insert(lessons)
        .values({
          courseId: courseId,
          title: sourceLesson.title,
          content: sourceLesson.content,
          videoUrl: sourceLesson.videoUrl,
          durationMinutes: sourceLesson.durationMinutes,
          orderIndex: nextOrderIndex++,
          resources: sourceLesson.resources,
          moduleId: sourceLesson.moduleId,
        })
        .returning();

      assignedLessons.push({
        id: String(newLesson.id),
        title: String(newLesson.title),
        content: newLesson.content,
        videoUrl: newLesson.videoUrl,
        durationMinutes: newLesson.durationMinutes,
        orderIndex: Number(newLesson.orderIndex),
        courseId: String(newLesson.courseId),
      });
    }

    return NextResponse.json({
      success: true,
      assigned: assignedLessons.length,
      lessons: assignedLessons,
    }, { status: 201 });
  } catch (error) {
    console.error('Error assigning lessons to course:', error);
    return NextResponse.json(
      { error: 'Failed to assign lessons to course' },
      { status: 500 }
    );
  }
}
