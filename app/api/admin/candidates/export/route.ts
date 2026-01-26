import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, and, sql, desc } from 'drizzle-orm';
import { sanitizeUrlParam } from '@/lib/security/url-validation';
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
    const skills = sanitizeUrlParam(searchParams.get('skills'));
    const location = sanitizeUrlParam(searchParams.get('location'));
    const employmentType = sanitizeUrlParam(searchParams.get('employmentType'));
    const availabilityStatus = sanitizeUrlParam(searchParams.get('availabilityStatus'));
    const isStudent = sanitizeUrlParam(searchParams.get('isStudent'));

    // Validate employment type enum
    const validEmploymentTypes = ['full_time', 'contract', 'freelance', 'open_to_all'];
    if (employmentType && !validEmploymentTypes.includes(employmentType)) {
      return NextResponse.json(
        { error: 'Invalid employment type' },
        { status: 400 }
      );
    }

    // Validate availability status enum
    const validAvailabilityStatuses = ['available', 'not_available', 'employed'];
    if (availabilityStatus && !validAvailabilityStatuses.includes(availabilityStatus)) {
      return NextResponse.json(
        { error: 'Invalid availability status' },
        { status: 400 }
      );
    }

    // Build filter conditions
    const conditions = [];

    if (skills) {
      conditions.push(
        sql`exists (
          select 1 from jsonb_array_elements_text(${candidateProfiles.skills}) as skill
          where skill ILIKE ${`%${skills}%`}
        )`
      );
    }

    if (location) {
      conditions.push(
        sql`${candidateProfiles.location} ILIKE ${`%${location}%`}`
      );
    }

    if (employmentType) {
      conditions.push(
        eq(candidateProfiles.employmentType, employmentType as any)
      );
    }

    if (availabilityStatus) {
      conditions.push(
        eq(candidateProfiles.availabilityStatus, availabilityStatus as any)
      );
    }

    if (isStudent === 'true') {
      conditions.push(
        eq(candidateProfiles.isStudent, true)
      );
    } else if (isStudent === 'false') {
      conditions.push(
        eq(candidateProfiles.isStudent, false)
      );
    }

    // Fetch all candidates with filters (no pagination for export)
    const candidates = await db
      .select({
        name: users.name,
        email: users.email,
        location: candidateProfiles.location,
        skills: candidateProfiles.skills,
        employmentType: candidateProfiles.employmentType,
        availabilityStatus: candidateProfiles.availabilityStatus,
        isStudent: candidateProfiles.isStudent,
        isGraduate: candidateProfiles.isGraduate,
        about: candidateProfiles.about,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      )
      .orderBy(desc(users.createdAt));

    // Generate CSV with UTF-8 BOM for Excel compatibility
    // Feature #246: Export candidates to CSV - Admin sees FULL data (no anonymization)
    const csvHeader = '\uFEFFName,Email,Location,Skills,Employment Type,Availability,Student,Graduate,About\n';

    const csvRows = candidates.map((candidate) => {
      // Escape CSV fields: wrap in quotes if contains comma, quote, or newline
      const escapeField = (field: string | null | undefined): string => {
        if (field === null || field === undefined) return '';
        const str = String(field).replace(/"/g, '""'); // Escape quotes by doubling
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
          return `"${str}"`;
        }
        return str;
      };

      // Format skills array as comma-separated list
      const skillsStr = candidate.skills && candidate.skills.length > 0
        ? candidate.skills.join('; ')
        : '';

      // Format employment type
      const employmentTypeMap: Record<string, string> = {
        full_time: 'Full-time',
        contract: 'Contract',
        freelance: 'Freelance',
        open_to_all: 'Open to All',
      };
      const employmentTypeStr = employmentTypeMap[candidate.employmentType] || candidate.employmentType;

      // Format availability status
      const availabilityMap: Record<string, string> = {
        available: 'Available',
        not_available: 'Not Available',
        employed: 'Employed',
      };
      const availabilityStr = availabilityMap[candidate.availabilityStatus] || candidate.availabilityStatus;

      // Format boolean fields
      const studentStr = candidate.isStudent ? 'Yes' : 'No';
      const graduateStr = candidate.isGraduate ? 'Yes' : 'No';

      return [
        escapeField(candidate.name),
        escapeField(candidate.email),
        escapeField(candidate.location),
        escapeField(skillsStr),
        escapeField(employmentTypeStr),
        escapeField(availabilityStr),
        escapeField(studentStr),
        escapeField(graduateStr),
        escapeField(candidate.about),
      ].join(',');
    });

    const csvContent = csvHeader + csvRows.join('\n');

    // Return CSV file with appropriate headers
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="candidates-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting candidates:', error);
    return NextResponse.json(
      { error: 'Failed to export candidates' },
      { status: 500 }
    );
  }
}
