import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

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
        { error: 'Invalid candidate ID format' },
        { status: 400 }
      );
    }

    // Fetch candidate by ID
    const candidate = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatarUrl: users.avatarUrl,
        phone: candidateProfiles.phone,
        location: candidateProfiles.location,
        skills: candidateProfiles.skills,
        employmentType: candidateProfiles.employmentType,
        availabilityStatus: candidateProfiles.availabilityStatus,
        isStudent: candidateProfiles.isStudent,
        isGraduate: candidateProfiles.isGraduate,
        about: candidateProfiles.about,
        experience: candidateProfiles.experience,
        education: candidateProfiles.education,
        portfolioUrl: candidateProfiles.portfolioUrl,
        githubUrl: candidateProfiles.githubUrl,
        linkedinUrl: candidateProfiles.linkedinUrl,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(eq(users.id, id))
      .limit(1);

    if (!candidate || candidate.length === 0) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    const candidateData = candidate[0];

    // Anonymize data for public view
    const nameParts = (candidateData.name || '').split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts[nameParts.length - 1] || '';
    const anonymizedName = `${firstName} ${lastName.charAt(0)}${'*'.repeat(Math.min(lastName.length - 1, 6))}`;

    const emailParts = (candidateData.email || '').split('@');
    const emailLocal = emailParts[0] || '';
    const emailDomain = emailParts[1] || '';
    const anonymizedEmail = `${emailLocal.charAt(0)}***@${emailDomain}`;

    // Feature #307: Mask phone number showing only last 4 digits in format ***-***-XXXX
    let anonymizedPhone = null;
    if (candidateData.phone && candidateData.phone.length > 0) {
      const phoneDigits = candidateData.phone.replace(/\D/g, ''); // Remove non-digits
      if (phoneDigits.length >= 4) {
        const lastFour = phoneDigits.slice(-4);
        anonymizedPhone = `***-***-${lastFour}`;
      }
    }

    return NextResponse.json({
      ...candidateData,
      name: anonymizedName,
      email: anonymizedEmail,
      phone: anonymizedPhone,
    });
  } catch (error) {
    console.error('[API] Error fetching candidate:', error);
    console.error('[API] Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      error: error
    });
    return NextResponse.json(
      {
        error: 'Failed to fetch candidate',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
