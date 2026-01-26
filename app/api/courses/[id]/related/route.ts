import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs, lessons } from '@/lib/db/schema';
import { eq, and, ne, asc, desc, sql } from 'drizzle-orm';

// Feature #341: Related courses endpoint
console.log('[Feature #341] courses/[id]/related/route.ts loaded -', new Date().toISOString());

/**
 * GET /api/courses/[id]/related
 *
 * Returns related courses based on category and level.
 * Returns up to 4 courses that match the same category and/or level.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[Feature #341] API called for related courses of:', id);

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid course ID format' },
        { status: 400 }
      );
    }

    // First get the current course's category and level
    const [currentCourse] = await db
      .select({
        category: courses.category,
        level: courses.level,
        programId: courses.programId,
      })
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);

    if (!currentCourse) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Query for related courses
    // Priority 1: Same category AND level
    // Priority 2: Same category (different level)
    // Priority 3: Same level (different category)
    const relatedCourses = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        durationMinutes: courses.durationMinutes,
        level: courses.level,
        category: courses.category,
        programId: courses.programId,
        programTitle: programs.title,
        programThumbnailUrl: programs.thumbnailUrl,
        programSelfPacedPrice: programs.selfPacedPrice,
      })
      .from(courses)
      .innerJoin(programs, eq(courses.programId, programs.id))
      .where(
        and(
          ne(courses.id, id), // Exclude the current course
          sql`(${courses.category} = ${currentCourse.category} OR ${courses.level} = ${currentCourse.level})`
        )
      )
      .orderBy(
        // Order by: same category & level first, then same category, then same level
        sql`CASE
          WHEN ${courses.category} = ${currentCourse.category} AND ${courses.level} = ${currentCourse.level} THEN 1
          WHEN ${courses.category} = ${currentCourse.category} THEN 2
          WHEN ${courses.level} = ${currentCourse.level} THEN 3
          ELSE 4
        END`,
        asc(courses.createdAt)
      )
      .limit(4);

    // Get lesson count for each related course
    const relatedCoursesWithLessonCount = await Promise.all(
      relatedCourses.map(async (course) => {
        const courseLessons = await db
          .select({ id: lessons.id })
          .from(lessons)
          .where(eq(lessons.courseId, course.id));

        return {
          id: String(course.id),
          title: String(course.title),
          description: String(course.description),
          durationMinutes: Number(course.durationMinutes),
          level: String(course.level),
          category: String(course.category),
          programId: String(course.programId),
          programTitle: String(course.programTitle),
          programThumbnailUrl: course.programThumbnailUrl,
          programSelfPacedPrice: String(course.programSelfPacedPrice),
          lessonCount: courseLessons.length,
        };
      })
    );

    console.log(`[Feature #341] Found ${relatedCoursesWithLessonCount.length} related courses for course ${id}`);

    return NextResponse.json(relatedCoursesWithLessonCount);
  } catch (error) {
    console.error('[Feature #341] Error fetching related courses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch related courses' },
      { status: 500 }
    );
  }
}
