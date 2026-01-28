import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, or, and, sql, desc } from 'drizzle-orm';
import { sanitizeUrlParam } from '@/lib/security/url-validation';
import { rateLimiters } from '@/lib/api/rate-limiter';
import { handleDatabaseError } from '@/lib/db/error-handler';

export async function GET(request: NextRequest) {
  // Apply rate limiting (100 requests per 15 minutes for public endpoints)
  return rateLimiters.public(request, async () => {
    try {
      const searchParams = request.nextUrl.searchParams;
    const skills = sanitizeUrlParam(searchParams.get('skills'));
    const location = sanitizeUrlParam(searchParams.get('location'));
    const employmentType = sanitizeUrlParam(searchParams.get('employmentType'));
    const availabilityStatus = sanitizeUrlParam(searchParams.get('availabilityStatus'));
    const isStudent = sanitizeUrlParam(searchParams.get('isStudent'));

    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '9', 10);
    const offset = (page - 1) * limit;

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 50) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }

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

    // Feature #40: Filter by visibility - only show public and employers_only profiles
    // Private profiles are hidden from everyone
    // Employers-only profiles are shown to everyone (no separate employer role yet)
    conditions.push(
      sql`(${candidateProfiles.visibility} = 'public' OR ${candidateProfiles.visibility} = 'employers_only')`
    );

    if (skills) {
      // Filter by skills (JSON array contains the skill)
      // Feature #183: Case-insensitive search
      // Feature #184: Partial match search (e.g., "jav" finds "javascript", "java")
      // sanitizeUrlParam already blocks XSS patterns, so we can trust the input
      // Drizzle ORM parameterized queries prevent SQL injection
      // Special characters like +, #, . are allowed and handled correctly
      conditions.push(
        sql`exists (
          select 1 from jsonb_array_elements_text(${candidateProfiles.skills}) as skill
          where skill ILIKE ${`%${skills}%`}
        )`
      );
    }

    if (location) {
      // Feature #183: Case-insensitive partial match on location
      // Using ILIKE instead of LIKE for case-insensitive search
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

    // Fetch candidates with filters and pagination
    // Feature #235: Sort by createdAt DESC (newest first) to ensure consistent ordering
    // PostgreSQL timestamps are stored in UTC, so sorting works correctly across timezone boundaries
    const candidates = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        location: candidateProfiles.location,
        skills: candidateProfiles.skills,
        employmentType: candidateProfiles.employmentType,
        availabilityStatus: candidateProfiles.availabilityStatus,
        isStudent: candidateProfiles.isStudent,
        isGraduate: candidateProfiles.isGraduate,
        about: candidateProfiles.about,
        experience: candidateProfiles.experience,
        phone: candidateProfiles.phone,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      )
      .orderBy(desc(users.createdAt)) // Sort by creation date, newest first
      .limit(limit)
      .offset(offset);

    // Get total count for pagination (same filters as main query)
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      );

    const totalCount = countResult[0]?.count || 0;

    // Anonymize data for public view
    const anonymizedCandidates = candidates.map((candidate) => {
      const nameParts = (candidate.name || '').split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts[nameParts.length - 1] || '';
      const anonymizedName = `${firstName} ${lastName.charAt(0)}${'*'.repeat(Math.min(lastName.length - 1, 6))}`;

      const emailParts = (candidate.email || '').split('@');
      const emailLocal = emailParts[0] || '';
      const emailDomain = emailParts[1] || '';
      const anonymizedEmail = `${emailLocal.charAt(0)}***@${emailDomain}`;

      // Feature #307: Mask phone number showing only last 4 digits
      let maskedPhone = null;
      if (candidate.phone && candidate.phone.length > 0) {
        const phoneDigits = candidate.phone.replace(/\D/g, ''); // Remove non-digits
        if (phoneDigits.length >= 4) {
          const lastFour = phoneDigits.slice(-4);
          maskedPhone = `***-***-${lastFour}`;
        }
      }

      return {
        ...candidate,
        name: anonymizedName,
        email: anonymizedEmail,
        phone: maskedPhone,
      };
    });

    return NextResponse.json({
      candidates: anonymizedCandidates,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching candidates:', error);

    // Feature #107: Handle database connection errors gracefully
    const dbError = handleDatabaseError(error);
    if (dbError.isConnectionError) {
      return NextResponse.json(
        {
          error: dbError.userMessage,
          retryable: dbError.shouldRetry,
        },
        { status: dbError.statusCode }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
  });
}
