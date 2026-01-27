import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/session';
import { db } from '@/lib/db/drizzle';
import { programs, courses, lessons, cohorts } from '@/lib/db/schema';
import { eq, asc } from 'drizzle-orm';
import { logAdminAction } from '@/lib/utils/activity-log';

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
        { error: 'Invalid program ID format' },
        { status: 400 }
      );
    }

    // Get the program
    const [program] = await db
      .select({
        id: programs.id,
        title: programs.title,
        description: programs.description,
        thumbnailUrl: programs.thumbnailUrl,
        selfPacedPrice: programs.selfPacedPrice,
        instructorLedPrice: programs.instructorLedPrice,
        type: programs.type,
        isFeatured: programs.isFeatured,
        whatsIncluded: programs.whatsIncluded,
      })
      .from(programs)
      .where(eq(programs.id, id))
      .limit(1);

    if (!program) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      );
    }

    // Get courses for this program
    const programCourses = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        durationMinutes: courses.durationMinutes,
      })
      .from(courses)
      .where(eq(courses.programId, id))
      .orderBy(asc(courses.orderIndex));

    // Get cohorts for this program (for instructor-led programs)
    const programCohorts = await db
      .select({
        id: cohorts.id,
        name: cohorts.name,
        startDate: cohorts.startDate,
        endDate: cohorts.endDate,
        capacity: cohorts.capacity,
        currentEnrollment: cohorts.currentEnrollment,
        status: cohorts.status,
      })
      .from(cohorts)
      .where(eq(cohorts.programId, id))
      .orderBy(asc(cohorts.startDate));

    // Get lessons for each course and calculate course duration as sum of lesson durations
    const coursesWithLessons = [];
    for (const course of programCourses) {
      const courseLessons = await db
        .select({
          id: lessons.id,
          title: lessons.title,
          durationMinutes: lessons.durationMinutes,
        })
        .from(lessons)
        .where(eq(lessons.courseId, course.id))
        .orderBy(asc(lessons.orderIndex));

      // Calculate course duration as sum of all lesson durations
      const calculatedDurationMinutes = courseLessons.reduce(
        (sum, lesson) => sum + Number(lesson.durationMinutes),
        0
      );

      coursesWithLessons.push({
        id: String(course.id),
        title: String(course.title),
        description: String(course.description),
        durationMinutes: calculatedDurationMinutes, // Use calculated duration, not stored value
        lessons: courseLessons.map(l => ({
          id: String(l.id),
          title: String(l.title),
          durationMinutes: Number(l.durationMinutes),
        })),
      });
    }

    const responseData = {
      id: String(program.id),
      title: String(program.title),
      description: String(program.description),
      thumbnailUrl: String(program.thumbnailUrl || ''),
      selfPacedPrice: String(program.selfPacedPrice),
      instructorLedPrice: String(program.instructorLedPrice),
      type: String(program.type),
      isFeatured: Boolean(program.isFeatured),
      whatsIncluded: Array.isArray(program.whatsIncluded) ? program.whatsIncluded : [],
      courses: coursesWithLessons,
      cohorts: programCohorts.map(cohort => ({
        id: String(cohort.id),
        name: String(cohort.name),
        startDate: String(cohort.startDate),
        endDate: String(cohort.endDate),
        capacity: Number(cohort.capacity),
        currentEnrollment: Number(cohort.currentEnrollment),
        status: String(cohort.status),
      })),
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Failed to fetch program:', error);
    return NextResponse.json(
      { error: 'Failed to fetch program' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify authentication
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(sessionCookie.value);
    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate numeric fields (prices) if provided
    if (body.selfPacedPrice !== undefined) {
      const selfPacedPrice = parseFloat(body.selfPacedPrice);
      if (isNaN(selfPacedPrice) || selfPacedPrice < 0 || selfPacedPrice > 999999.99) {
        return NextResponse.json(
          { error: 'Self-paced price must be between $0 and $999,999.99' },
          { status: 400 }
        );
      }
    }

    if (body.instructorLedPrice !== undefined) {
      const instructorLedPrice = parseFloat(body.instructorLedPrice);
      if (isNaN(instructorLedPrice) || instructorLedPrice < 0 || instructorLedPrice > 999999.99) {
        return NextResponse.json(
          { error: 'Instructor-led price must be between $0 and $999,999.99' },
          { status: 400 }
        );
      }
    }

    // Update program
    const updated = await db
      .update(programs)
      .set({
        title: body.title,
        description: body.description,
        thumbnailUrl: body.thumbnailUrl,
        selfPacedPrice: body.selfPacedPrice,
        instructorLedPrice: body.instructorLedPrice,
        type: body.type,
        updatedAt: new Date()
      })
      .where(eq(programs.id, id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error('Failed to update program:', error);
    return NextResponse.json(
      { error: 'Failed to update program' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid program ID format' },
        { status: 400 }
      );
    }

    // Verify authentication
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(sessionCookie.value);
    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const adminUserId = payload.user.id;

    // Check if program exists
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.id, id))
      .limit(1);

    if (!program) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      );
    }

    // Log the deletion before performing it (for audit trail)
    await logAdminAction(
      adminUserId,
      'program_deleted',
      'program',
      id,
      {
        programTitle: program.title,
        programType: program.type,
        deletedAt: new Date().toISOString(),
      }
    );

    // Delete program (cascade will handle courses and lessons via database constraints)
    await db.delete(programs).where(eq(programs.id, id));

    return NextResponse.json({ success: true, message: 'Program deleted successfully' });
  } catch (error) {
    console.error('Failed to delete program:', error);
    return NextResponse.json(
      { error: 'Failed to delete program' },
      { status: 500 }
    );
  }
}
