import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, candidateProfiles } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';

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

    // Feature #37: Authorization check - students can only view their own profile
    const user = await getUser();

    // First fetch the profile to get the userId for authorization check
    const profileForAuth = await db
      .select({ userId: candidateProfiles.userId })
      .from(candidateProfiles)
      .where(eq(candidateProfiles.id, id))
      .limit(1);

    if (!profileForAuth || profileForAuth.length === 0) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    const profileUserId = profileForAuth[0].userId;

    if (user) {
      // User is authenticated
      if (user.role === 'student' && user.id !== profileUserId) {
        // Student trying to view another student's profile - FORBIDDEN
        return NextResponse.json(
          { error: 'Access denied. Students can only view their own profile.' },
          { status: 403 }
        );
      }
      // Admins can view any profile
      // Students viewing their own profile can proceed
      // Public users (no auth) can proceed (will get anonymized data)
    }

    // Fetch candidate by profile ID
    const candidate = await db
      .select({
        id: users.id,
        profileId: candidateProfiles.id,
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
        resumeUrl: candidateProfiles.resumeUrl,
      })
      .from(candidateProfiles)
      .innerJoin(users, eq(candidateProfiles.userId, users.id))
      .where(eq(candidateProfiles.id, id))
      .limit(1);

    if (!candidate || candidate.length === 0) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    const candidateData = candidate[0];

    // Feature #37: Check if user is viewing their own profile or is an admin
    const isOwnProfile = user && user.id === profileUserId;
    const isAdmin = user && user.role === 'admin';

    // Show full data only to admins or when viewing own profile
    // Otherwise, anonymize the data for public view
    if (isOwnProfile || isAdmin) {
      // Return full, non-anonymized data
      return NextResponse.json(candidateData);
    }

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
