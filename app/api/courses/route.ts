import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs, lessons } from '@/lib/db/schema';
import { eq, asc, desc, max, and } from 'drizzle-orm';
import { createHash } from 'crypto';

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

/**
 * Generate idempotency key from request body
 * This ensures that identical requests produce the same key
 */
function generateIdempotencyKey(body: any): string {
  const bodyString = JSON.stringify(body);
  return createHash('sha256').update(bodyString).digest('hex');
}

/**
 * POST /api/courses
 *
 * Creates a new course for a program.
 * Used by admin curriculum builder.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { programId, title, description, durationMinutes } = body;

    // Validation
    if (!programId || !title) {
      return NextResponse.json(
        { error: 'Program ID and title are required' },
        { status: 400 }
      );
    }

    // Verify program exists
    const program = await db
      .select()
      .from(programs)
      .where(eq(programs.id, programId))
      .limit(1);

    if (program.length === 0) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      );
    }

    // Feature #105: Duplicate prevention - Check for existing course with same title in same program
    // We look for courses with the same title in this program created within the last 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const [existingCourse] = await db
      .select()
      .from(courses)
      .where(
        and(
          eq(courses.programId, programId),
          eq(courses.title, title.trim())
        )
      )
      .limit(1);

    // If course exists and was created recently, it's likely a duplicate request
    if (existingCourse) {
      const createdAt = new Date(existingCourse.createdAt || 0);
      if (createdAt > fiveMinutesAgo) {
        // Course was just created - return it (idempotent response)
        console.log('[Idempotency] Returning existing course:', existingCourse.id);
        return NextResponse.json({
          id: String(existingCourse.id),
          title: String(existingCourse.title),
          description: existingCourse.description,
          durationMinutes: existingCourse.durationMinutes,
          orderIndex: Number(existingCourse.orderIndex),
          programId: String(existingCourse.programId),
        }, { status: 200 });
      }

      // Course exists but was created more than 5 minutes ago - this is a duplicate title
      return NextResponse.json(
        { error: `A course with the title "${title}" already exists in this program` },
        { status: 409 }
      );
    }

    // Get the next order index for this program
    const maxOrderResult = await db
      .select({ maxOrder: max(courses.orderIndex) })
      .from(courses)
      .where(eq(courses.programId, programId));

    const nextOrderIndex = (maxOrderResult[0]?.maxOrder ?? -1) + 1;

    // Create the course
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId,
        title: title.trim(),
        description: description?.trim() || null,
        durationMinutes: durationMinutes || null,
        orderIndex: nextOrderIndex,
      })
      .returning();

    return NextResponse.json({
      id: String(newCourse.id),
      title: String(newCourse.title),
      description: newCourse.description,
      durationMinutes: newCourse.durationMinutes,
      orderIndex: Number(newCourse.orderIndex),
      programId: String(newCourse.programId),
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating course:', error);

    // Feature #105: Handle unique constraint violations
    if (error instanceof Object && 'code' in error && error.code === '23505') {
      return NextResponse.json(
        { error: 'A course with this title already exists in this program' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create course' },
      { status: 500 }
    );
  }
}
