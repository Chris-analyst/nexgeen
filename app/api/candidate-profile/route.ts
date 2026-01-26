import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { candidateProfiles } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';

// GET - Retrieve user's candidate profile
export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const profile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    return NextResponse.json(profile || null);
  } catch (error) {
    console.error('Failed to fetch candidate profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

// POST - Create or update candidate profile
export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Check if profile exists
    const existingProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    if (existingProfile) {
      // Update existing profile (apply defaults if empty string from placeholder)
      const [updated] = await db
        .update(candidateProfiles)
        .set({
          phone: body.phone || existingProfile.phone,
          location: body.location || existingProfile.location,
          employmentType: body.employmentType && body.employmentType !== ''
            ? body.employmentType
            : existingProfile.employmentType,
          availabilityStatus: body.availabilityStatus && body.availabilityStatus !== ''
            ? body.availabilityStatus
            : existingProfile.availabilityStatus,
          about: body.about !== undefined ? body.about : existingProfile.about,
          skills: body.skills || existingProfile.skills,
          isStudent: body.isStudent !== undefined ? body.isStudent : existingProfile.isStudent,
          isGraduate: body.isGraduate !== undefined ? body.isGraduate : existingProfile.isGraduate,
          updatedAt: new Date(),
        })
        .where(eq(candidateProfiles.userId, user.id))
        .returning();

      return NextResponse.json(updated);
    } else {
      // Create new profile with defaults (apply if empty string from placeholder)
      const [newProfile] = await db
        .insert(candidateProfiles)
        .values({
          userId: user.id,
          phone: body.phone || null,
          location: body.location || null,
          employmentType: body.employmentType && body.employmentType !== ''
            ? body.employmentType
            : 'open_to_all', // ✅ Default
          availabilityStatus: body.availabilityStatus && body.availabilityStatus !== ''
            ? body.availabilityStatus
            : 'available', // ✅ Default
          about: body.about || null,
          skills: body.skills || [],
          isStudent: body.isStudent || false,
          isGraduate: body.isGraduate || false,
        })
        .returning();

      return NextResponse.json(newProfile, { status: 201 });
    }
  } catch (error) {
    console.error('Failed to save candidate profile:', error);
    return NextResponse.json(
      { error: 'Failed to save profile' },
      { status: 500 }
    );
  }
}
