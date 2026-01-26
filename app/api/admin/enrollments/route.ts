import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, programs, cohorts } from '@/lib/db/schema';
import { eq, isNull, desc, sql, like } from 'drizzle-orm';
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
    const status = searchParams.get('status') || '';

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build search condition
    let searchCondition = undefined;
    if (search) {
      searchCondition = sql`(${users.name} ILIKE ${`%${search}%`} OR ${users.email} ILIKE ${`%${search}%`} OR ${programs.title} ILIKE ${`%${search}%`})`;
    }

    // Build status condition
    let statusCondition = undefined;
    if (status) {
      // Cast to proper enum type to satisfy TypeScript
      statusCondition = eq(enrollments.status, status as 'active' | 'completed' | 'cancelled');
    }

    // Build where clause
    const whereClause = sql`${isNull(users.deletedAt)} ${searchCondition ? sql`AND ${searchCondition}` : sql``} ${statusCondition ? sql`AND ${statusCondition}` : sql``}`;

    // Fetch enrollments with user and program details
    const enrollmentsList = await db
      .select({
        id: enrollments.id,
        userId: enrollments.userId,
        programId: enrollments.programId,
        cohortId: enrollments.cohortId,
        status: enrollments.status,
        progressPercentage: enrollments.progressPercentage,
        enrolledAt: enrollments.enrolledAt,
        completedAt: enrollments.completedAt,
        userName: users.name,
        userEmail: users.email,
        programTitle: programs.title,
        programType: programs.type,
        cohortName: cohorts.name,
      })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.userId, users.id))
      .innerJoin(programs, eq(enrollments.programId, programs.id))
      .leftJoin(cohorts, eq(enrollments.cohortId, cohorts.id))
      .where(whereClause)
      .orderBy(desc(enrollments.enrolledAt))
      .limit(limit)
      .offset(offset);

    // Get total count for pagination
    const totalCountResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.userId, users.id))
      .innerJoin(programs, eq(enrollments.programId, programs.id))
      .leftJoin(cohorts, eq(enrollments.cohortId, cohorts.id))
      .where(whereClause);

    const totalCount = Number(totalCountResult[0].count);
    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      enrollments: enrollmentsList,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch enrollments' },
      { status: 500 }
    );
  }
}
