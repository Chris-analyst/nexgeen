import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, enrollments, programs } from '@/lib/db/schema';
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

    // Build search condition
    let searchCondition = undefined;
    if (search) {
      searchCondition = sql`(${users.name} ILIKE ${`%${search}%`} OR ${users.email} ILIKE ${`%${search}%`})`;
    }

    // Fetch all students (no pagination for export)
    const students = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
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
      .orderBy(desc(users.createdAt));

    // Fetch enrollment and progress data for each student
    const studentsWithData = await Promise.all(
      students.map(async (student) => {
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

        // Format enrollments as a list for CSV
        const enrollmentsList = studentEnrollments.map(e =>
          `${e.programTitle} (${e.status}${e.progressPercentage ? `: ${e.progressPercentage}%` : ''})`
        ).join('; ');

        return {
          name: student.name,
          email: student.email,
          totalEnrollments,
          activeEnrollments,
          completedEnrollments,
          averageProgress,
          enrollmentsList,
          joinedDate: new Date(student.createdAt).toLocaleDateString(),
        };
      })
    );

    // Generate CSV with UTF-8 BOM for Excel compatibility
    // Feature #248: Export students report - name, email, enrollments, progress
    const csvHeader = '\uFEFFName,Email,Total Enrollments,Active Enrollments,Completed Enrollments,Average Progress,Enrollments,Joined Date\n';

    const csvRows = studentsWithData.map((student) => {
      // Escape CSV fields: wrap in quotes if contains comma, quote, or newline
      const escapeField = (field: string | number | null | undefined): string => {
        if (field === null || field === undefined) return '';
        const str = String(field).replace(/"/g, '""'); // Escape quotes by doubling
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
          return `"${str}"`;
        }
        return str;
      };

      return [
        escapeField(student.name),
        escapeField(student.email),
        escapeField(student.totalEnrollments),
        escapeField(student.activeEnrollments),
        escapeField(student.completedEnrollments),
        escapeField(`${student.averageProgress}%`),
        escapeField(student.enrollmentsList),
        escapeField(student.joinedDate),
      ].join(',');
    });

    const csvContent = csvHeader + csvRows.join('\n');

    // Return CSV file with appropriate headers
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="students-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting students:', error);
    return NextResponse.json(
      { error: 'Failed to export students' },
      { status: 500 }
    );
  }
}
