import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs, lessons } from '@/lib/db/schema';
import { eq, asc, desc } from 'drizzle-orm';

/**
 * GET /api/courses
 *
 * Returns all courses with their associated program and lesson information.
 * Used for the courses browsing page.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const programId = searchParams.get('programId');

    // Build query - use conditional to avoid type issues
    const allCourses = await (programId
      ? db
          .select({
            id: courses.id,
            title: courses.title,
            description: courses.description,
            durationMinutes: courses.durationMinutes,
            orderIndex: courses.orderIndex,
            programId: courses.programId,
            programTitle: programs.title,
            programThumbnailUrl: programs.thumbnailUrl,
            programSelfPacedPrice: programs.selfPacedPrice,
            programType: programs.type,
          })
          .from(courses)
          .innerJoin(programs, eq(courses.programId, programs.id))
          .where(eq(courses.programId, programId))
          .orderBy(desc(courses.createdAt))
      : db
          .select({
            id: courses.id,
            title: courses.title,
            description: courses.description,
            durationMinutes: courses.durationMinutes,
            orderIndex: courses.orderIndex,
            programId: courses.programId,
            programTitle: programs.title,
            programThumbnailUrl: programs.thumbnailUrl,
            programSelfPacedPrice: programs.selfPacedPrice,
            programType: programs.type,
          })
          .from(courses)
          .innerJoin(programs, eq(courses.programId, programs.id))
          .orderBy(desc(courses.createdAt))
    );

    // Get lessons count for each course
    const coursesWithLessonCount = await Promise.all(
      allCourses.map(async (course) => {
        const courseLessons = await db
          .select({ id: lessons.id })
          .from(lessons)
          .where(eq(lessons.courseId, course.id));

        return {
          id: String(course.id),
          title: String(course.title),
          description: String(course.description),
          durationMinutes: Number(course.durationMinutes),
          orderIndex: Number(course.orderIndex),
          programId: String(course.programId),
          programTitle: String(course.programTitle),
          programThumbnailUrl: course.programThumbnailUrl,
          programSelfPacedPrice: String(course.programSelfPacedPrice),
          programType: String(course.programType),
          lessonCount: courseLessons.length,
        };
      })
    );

    return NextResponse.json(coursesWithLessonCount);
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}
