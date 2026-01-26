import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, programs, candidateProfiles } from '@/lib/db/schema';
import { eq, and, isNull, desc, sql } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/session';

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication using session cookie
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

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const search = searchParams.get('search')?.trim() || '';

    const offset = (page - 1) * limit;

    // Build search condition
    let searchCondition = undefined;
    if (search) {
      searchCondition = sql`(${users.name} ILIKE ${`%${search}%`} OR ${users.email} ILIKE ${`%${search}%`})`;
    }

    // Fetch students with enrollment counts
    const studentsData = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(
        and(
          eq(users.role, 'student'),
          isNull(users.deletedAt),
          searchCondition ? and(searchCondition) : undefined
        )
      )
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count for pagination
    const totalCountResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(
        and(
          eq(users.role, 'student'),
          isNull(users.deletedAt),
          searchCondition ? and(searchCondition) : undefined
        )
      );

    const totalCount = totalCountResult[0]?.count || 0;
    const totalPages = Math.ceil(totalCount / limit);

    // Fetch enrollment and progress data for each student
    const studentsWithStats = await Promise.all(
      studentsData.map(async (student) => {
        // Get enrollments for this student
        const studentEnrollments = await db
          .select({
            id: enrollments.id,
            programId: enrollments.programId,
            status: enrollments.status,
            progressPercentage: enrollments.progressPercentage,
            enrolledAt: enrollments.enrolledAt,
            completedAt: enrollments.completedAt,
            programTitle: programs.title,
          })
          .from(enrollments)
          .innerJoin(programs, eq(enrollments.programId, programs.id))
          .where(eq(enrollments.userId, student.id));

        // Calculate stats
        const totalEnrollments = studentEnrollments.length;
        const activeEnrollments = studentEnrollments.filter(e => e.status === 'active').length;
        const completedEnrollments = studentEnrollments.filter(e => e.status === 'completed').length;
        const averageProgress = totalEnrollments > 0
          ? Math.round(studentEnrollments.reduce((sum, e) => sum + (e.progressPercentage || 0), 0) / totalEnrollments)
          : 0;

        return {
          ...student,
          totalEnrollments,
          activeEnrollments,
          completedEnrollments,
          averageProgress,
          enrollments: studentEnrollments,
        };
      })
    );

    return NextResponse.json({
      students: studentsWithStats,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json(
      { error: 'Failed to fetch students' },
      { status: 500 }
    );
  }
}
