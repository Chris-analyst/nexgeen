import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, and, sql, desc } from 'drizzle-orm';
import { sanitizeUrlParam } from '@/lib/security/url-validation';

export async function GET(request: NextRequest) {
  try {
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

    // Build filter conditions (same as main candidates endpoint)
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

    // Fetch ALL candidates matching filters (no pagination for export)
    const candidates = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        location: candidateProfiles.location,
        skills: candidateProfiles.skills,
        employmentType: candidateProfiles.employmentType,
        availabilityStatus: candidateProfiles.availabilityStatus,
        isStudent: candidateProfiles.isStudent,
        isGraduate: candidateProfiles.isGraduate,
        about: candidateProfiles.about,
        phone: candidateProfiles.phone,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      )
      .orderBy(desc(users.createdAt));

    // Anonymize data for CSV export (same as public view)
    const anonymizedCandidates = candidates.map((candidate) => {
      const nameParts = (candidate.name || '').split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts[nameParts.length - 1] || '';
      const anonymizedName = `${firstName} ${lastName.charAt(0)}${'*'.repeat(Math.min(lastName.length - 1, 6))}`;

      const emailParts = (candidate.email || '').split('@');
      const emailLocal = emailParts[0] || '';
      const emailDomain = emailParts[1] || '';
      const anonymizedEmail = `${emailLocal.charAt(0)}***@${emailDomain}`;

      return {
        ...candidate,
        name: anonymizedName,
        email: anonymizedEmail,
      };
    });

    // Generate CSV content
    const headers = [
      'Name',
      'Email',
      'Location',
      'Phone',
      'Skills',
      'Employment Type',
      'Availability Status',
      'Is Student',
      'Is Graduate',
      'About',
    ];

    const rows = anonymizedCandidates.map((candidate) => [
      candidate.name,
      candidate.email,
      candidate.location || '',
      candidate.phone || '',
      // Format skills array as comma-separated string
      Array.isArray(candidate.skills) ? candidate.skills.join('; ') : '',
      // Format employment type for readability
      candidate.employmentType === 'full_time'
        ? 'Full-time'
        : candidate.employmentType === 'contract'
        ? 'Contract'
        : candidate.employmentType === 'freelance'
        ? 'Freelance'
        : 'Open to All',
      // Format availability status for readability
      candidate.availabilityStatus === 'available'
        ? 'Available'
        : candidate.availabilityStatus === 'not_available'
        ? 'Not Available'
        : 'Employed',
      candidate.isStudent ? 'Yes' : 'No',
      candidate.isGraduate ? 'Yes' : 'No',
      // Escape quotes and handle multi-line text
      candidate.about ? `"${candidate.about.replace(/"/g, '""')}"` : '',
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');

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
