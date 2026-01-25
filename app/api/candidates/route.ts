import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, like, or, and, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const skills = searchParams.get('skills');
    const location = searchParams.get('location');
    const employmentType = searchParams.get('employmentType');
    const availabilityStatus = searchParams.get('availabilityStatus');
    const isStudent = searchParams.get('isStudent');

    // Build filter conditions
    const conditions = [];

    if (skills) {
      // Filter by skills (JSON array contains the skill)
      conditions.push(
        sql`${candidateProfiles.skills}::jsonb ? ${skills}`
      );
    }

    if (location) {
      // Case-insensitive partial match on location
      conditions.push(
        like(candidateProfiles.location, `%${location}%`)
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

    // Fetch candidates with filters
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
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        conditions.length > 0 ? and(...conditions) : undefined
      )
      .limit(50);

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

      return {
        ...candidate,
        name: anonymizedName,
        email: anonymizedEmail,
      };
    });

    return NextResponse.json(anonymizedCandidates);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
}
