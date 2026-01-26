import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, programs, cohorts } from '@/lib/db/schema';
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
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status') || '';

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

    // Fetch all enrollments with user and program details (no pagination for export)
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
      .orderBy(desc(enrollments.enrolledAt));

    // Generate CSV with UTF-8 BOM for Excel compatibility
    // Feature #250: Export enrollment data - student, program, status, progress%, enrolled_date
    const csvHeader = '\uFEFFStudent Name,Student Email,Program,Program Type,Cohort,Status,Progress %,Enrolled Date,Completed Date\n';

    const csvRows = enrollmentsList.map((enrollment) => {
      // Escape CSV fields: wrap in quotes if contains comma, quote, or newline
      const escapeField = (field: string | number | null | undefined): string => {
        if (field === null || field === undefined) return '';
        const str = String(field).replace(/"/g, '""'); // Escape quotes by doubling
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
          return `"${str}"`;
        }
        return str;
      };

      // Format program type for display
      const formatProgramType = (type: string) => {
        if (type === 'self_paced') return 'Self-Paced';
        if (type === 'instructor_led') return 'Instructor-Led';
        if (type === 'both') return 'Both';
        return type;
      };

      return [
        escapeField(enrollment.userName),
        escapeField(enrollment.userEmail),
        escapeField(enrollment.programTitle),
        escapeField(formatProgramType(enrollment.programType)),
        escapeField(enrollment.cohortName || ''),
        escapeField(enrollment.status),
        escapeField(enrollment.progressPercentage),
        escapeField(new Date(enrollment.enrolledAt).toLocaleDateString()),
        escapeField(enrollment.completedAt ? new Date(enrollment.completedAt).toLocaleDateString() : ''),
      ].join(',');
    });

    const csvContent = csvHeader + csvRows.join('\n');

    // Return CSV file with appropriate headers
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="enrollments-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting enrollments:', error);
    return NextResponse.json(
      { error: 'Failed to export enrollments' },
      { status: 500 }
    );
  }
}
