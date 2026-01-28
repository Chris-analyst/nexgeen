import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, lessons } from '@/lib/db/schema';
import { eq, max, desc } from 'drizzle-orm';

/**
 * POST /api/courses/[id]/duplicate
 *
 * Creates a duplicate of a course including all its lessons.
 * The duplicated course will have '(Copy)' appended to the title
 * and be placed immediately after the original course in the order.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;

    // Fetch the original course
    const [originalCourse] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, courseId))
      .limit(1);

    if (!originalCourse) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Fetch all lessons for the original course
    const originalLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.orderIndex);

    // Get the maximum order index for this program and add 1
    const [maxOrderResult] = await db
      .select({ maxOrder: max(courses.orderIndex) })
      .from(courses)
      .where(eq(courses.programId, originalCourse.programId));

    const newOrderIndex = (maxOrderResult?.maxOrder ?? -1) + 1;

    // Create the duplicated course
    const [duplicatedCourse] = await db
      .insert(courses)
      .values({
        programId: originalCourse.programId,
        title: `${originalCourse.title} (Copy)`,
        description: originalCourse.description || '',
        durationMinutes: originalCourse.durationMinutes || 0,
        orderIndex: newOrderIndex,
        level: originalCourse.level,
        category: originalCourse.category,
        language: originalCourse.language,
        hasCertificate: originalCourse.hasCertificate ?? true,
        learningOutcomes: originalCourse.learningOutcomes,
        prerequisites: originalCourse.prerequisites,
        averageRating: '0',
        reviewCount: 0,
        price: originalCourse.price || '0',
      })
      .returning();

    // Duplicate all lessons
    const duplicatedLessons = await Promise.all(
      originalLessons.map(async (lesson) => {
        const [newLesson] = await db
          .insert(lessons)
          .values({
            courseId: duplicatedCourse.id,
            moduleId: lesson.moduleId,
            title: lesson.title,
            content: lesson.content || '',
            videoUrl: lesson.videoUrl,
            durationMinutes: lesson.durationMinutes || 0,
            orderIndex: lesson.orderIndex || 0,
            resources: lesson.resources,
          })
          .returning();

        return newLesson;
      })
    );

    return NextResponse.json({
      id: String(duplicatedCourse.id),
      title: String(duplicatedCourse.title),
      description: duplicatedCourse.description,
      durationMinutes: duplicatedCourse.durationMinutes,
      orderIndex: Number(duplicatedCourse.orderIndex),
      programId: String(duplicatedCourse.programId),
      level: String(duplicatedCourse.level),
      category: String(duplicatedCourse.category),
      language: String(duplicatedCourse.language),
      hasCertificate: duplicatedCourse.hasCertificate,
      learningOutcomes: duplicatedCourse.learningOutcomes,
      prerequisites: duplicatedCourse.prerequisites,
      averageRating: String(duplicatedCourse.averageRating),
      reviewCount: duplicatedCourse.reviewCount,
      price: String(duplicatedCourse.price),
      lessons: duplicatedLessons.map(lesson => ({
        id: String(lesson.id),
        title: String(lesson.title),
        content: lesson.content,
        videoUrl: lesson.videoUrl,
        durationMinutes: lesson.durationMinutes,
        orderIndex: Number(lesson.orderIndex),
        resources: lesson.resources,
      })),
    }, { status: 201 });
  } catch (error) {
    console.error('Error duplicating course:', error);
    return NextResponse.json(
      { error: 'Failed to duplicate course' },
      { status: 500 }
    );
  }
}
