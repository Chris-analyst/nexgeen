import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, or, and, sql, desc } from 'drizzle-orm';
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

    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = (page - 1) * limit;

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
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

    // Fetch candidates with filters and pagination
    // Admin sees full data (no anonymization)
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
        resumeUrl: candidateProfiles.resumeUrl,
        phone: candidateProfiles.phone,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      )
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count for pagination
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      );

    const totalCount = countResult[0]?.count || 0;

    return NextResponse.json({
      candidates,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching admin candidates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
}
