import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs } from '@/lib/db/schema';
import { eq, or, and, max, inArray } from 'drizzle-orm';

/**
 * POST /api/programs/[id]/assign-courses
 *
 * Assigns multiple existing courses to a program.
 * Body: { courseIds: string[] }
 *
 * Each course will be duplicated and assigned to the target program
 * with proper order_index handling.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: programId } = await params;
    const body = await request.json();
    const { courseIds } = body;

    // Validation
    if (!programId) {
      return NextResponse.json(
        { error: 'Program ID is required' },
        { status: 400 }
      );
    }

    if (!courseIds || !Array.isArray(courseIds) || courseIds.length === 0) {
      return NextResponse.json(
        { error: 'Course IDs array is required' },
        { status: 400 }
      );
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(programId)) {
      return NextResponse.json(
        { error: 'Invalid program ID format' },
        { status: 400 }
      );
    }

    for (const courseId of courseIds) {
      if (!uuidRegex.test(courseId)) {
        return NextResponse.json(
          { error: `Invalid course ID format: ${courseId}` },
          { status: 400 }
        );
      }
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

    // Get the next order index for this program
    const maxOrderResult = await db
      .select({ maxOrder: max(courses.orderIndex) })
      .from(courses)
      .where(eq(courses.programId, programId));

    let nextOrderIndex = (maxOrderResult[0]?.maxOrder ?? -1) + 1;

    // Fetch all source courses
    const sourceCourses = await db
      .select()
      .from(courses)
      .where(inArray(courses.id, courseIds));

    if (sourceCourses.length === 0) {
      return NextResponse.json(
        { error: 'No courses found with provided IDs' },
        { status: 404 }
      );
    }

    // Duplicate and assign each course to the target program
    const assignedCourses = [];

    for (const sourceCourse of sourceCourses) {
      // Create a copy of the course for the target program
      const [newCourse] = await db
        .insert(courses)
        .values({
          programId: programId,
          title: sourceCourse.title,
          description: sourceCourse.description,
          durationMinutes: sourceCourse.durationMinutes,
          orderIndex: nextOrderIndex++,
          level: sourceCourse.level,
          category: sourceCourse.category,
          language: sourceCourse.language,
          hasCertificate: sourceCourse.hasCertificate,
          learningOutcomes: sourceCourse.learningOutcomes,
          prerequisites: sourceCourse.prerequisites,
          averageRating: sourceCourse.averageRating,
          reviewCount: sourceCourse.reviewCount,
          price: sourceCourse.price,
        })
        .returning();

      assignedCourses.push({
        id: String(newCourse.id),
        title: String(newCourse.title),
        description: newCourse.description,
        durationMinutes: newCourse.durationMinutes,
        orderIndex: Number(newCourse.orderIndex),
        programId: String(newCourse.programId),
      });
    }

    return NextResponse.json({
      success: true,
      assigned: assignedCourses.length,
      courses: assignedCourses,
    }, { status: 201 });
  } catch (error) {
    console.error('Error assigning courses to program:', error);
    return NextResponse.json(
      { error: 'Failed to assign courses to program' },
      { status: 500 }
    );
  }
}
