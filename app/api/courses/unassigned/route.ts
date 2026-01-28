import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses, programs } from '@/lib/db/schema';
import { eq, and, notInArray } from 'drizzle-orm';

/**
 * GET /api/courses/unassigned?programId={programId}
 *
 * Returns all courses that are NOT already assigned to the specified program.
 * Used for the "Add Existing Courses" multi-select modal.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const programId = searchParams.get('programId');

    // Validation
    if (!programId) {
      return NextResponse.json(
        { error: 'Program ID is required' },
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

    // Get all courses already in this program
    const existingCourses = await db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.programId, programId));

    const existingCourseIds = existingCourses.map((c) => String(c.id));

    // Get all courses NOT in this program
    // We need to get courses from other programs
    const unassignedCourses = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        durationMinutes: courses.durationMinutes,
        orderIndex: courses.orderIndex,
        programId: courses.programId,
        programTitle: programs.title,
      })
      .from(courses)
      .innerJoin(programs, eq(courses.programId, programs.id))
      .where(
        existingCourseIds.length > 0
          ? notInArray(courses.id, existingCourseIds)
          : undefined // Skip notInArray if no existing courses
      )
      .orderBy(courses.createdAt);

    return NextResponse.json(
      unassignedCourses.map((course) => ({
        id: String(course.id),
        title: String(course.title),
        description: String(course.description),
        durationMinutes: Number(course.durationMinutes),
        orderIndex: Number(course.orderIndex),
        programId: String(course.programId),
        programTitle: String(course.programTitle),
      }))
    );
  } catch (error) {
    console.error('Error fetching unassigned courses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch unassigned courses' },
      { status: 500 }
    );
  }
}
