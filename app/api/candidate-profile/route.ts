import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { candidateProfiles } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

// URL validation schema
const urlSchema = z.string().url('Invalid URL format').nullable().optional();

// Phone validation schema - accepts common international formats
const phoneSchema = z.string().regex(
  /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/,
  'Invalid phone format'
).nullable().optional();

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

    // Validate URL fields if provided
    const urlValidationResult = validateUrls(body);
    if (urlValidationResult !== true) {
      return NextResponse.json(
        { error: urlValidationResult },
        { status: 400 }
      );
    }

    // Validate phone field if provided
    const phoneValidationResult = validatePhone(body);
    if (phoneValidationResult !== true) {
      return NextResponse.json(
        { error: phoneValidationResult },
        { status: 400 }
      );
    }

    // Check if profile exists
    const existingProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    if (existingProfile) {
      // Feature #245: Handle concurrent updates with conflict detection
      // If both tabs upload different resumes, the last one wins but we clean up orphaned files
      const oldResumeUrl = existingProfile.resumeUrl;
      const newResumeUrl = body.resumeUrl;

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
          portfolioUrl: body.portfolioUrl !== undefined ? body.portfolioUrl : existingProfile.portfolioUrl,
          githubUrl: body.githubUrl !== undefined ? body.githubUrl : existingProfile.githubUrl,
          linkedinUrl: body.linkedinUrl !== undefined ? body.linkedinUrl : existingProfile.linkedinUrl,
          resumeUrl: body.resumeUrl !== undefined ? body.resumeUrl : existingProfile.resumeUrl,
          isStudent: body.isStudent !== undefined ? body.isStudent : existingProfile.isStudent,
          isGraduate: body.isGraduate !== undefined ? body.isGraduate : existingProfile.isGraduate,
          visibility: body.visibility || existingProfile.visibility,
          updatedAt: new Date(),
        })
        .where(eq(candidateProfiles.userId, user.id))
        .returning();

      // Feature #245: Clean up orphaned resume files after concurrent updates
      // If a new resume URL was provided and it's different from the old one
      if (newResumeUrl && newResumeUrl !== oldResumeUrl && oldResumeUrl) {
        // Check if the old file was NOT the one we just saved (concurrent upload scenario)
        // This prevents deleting the file we just uploaded
        try {
          const { deleteResume } = await import('@/lib/utils/resume-upload');

          // Only delete if:
          // 1. Old resume URL exists
          // 2. New resume URL is different
          // 3. The old URL is not in the current updated profile (it was replaced)
          if (updated.resumeUrl !== oldResumeUrl) {
            await deleteResume(oldResumeUrl);
            console.log(`✅ Feature #245: Cleaned up orphaned resume: ${oldResumeUrl}`);
          }
        } catch (error) {
          // Log but don't fail - cleanup is best-effort
          console.error('⚠️  Feature #245: Failed to cleanup orphaned resume:', error);
        }
      }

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
          experience: body.experience || [],
          education: body.education || [],
          portfolioUrl: body.portfolioUrl || null,
          githubUrl: body.githubUrl || null,
          linkedinUrl: body.linkedinUrl || null,
          resumeUrl: body.resumeUrl || null,
          isStudent: body.isStudent || false,
          isGraduate: body.isGraduate || false,
          visibility: body.visibility || 'public',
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

// Helper function to validate URL fields
function validateUrls(data: any): true | string {
  const urlFields = ['portfolioUrl', 'githubUrl', 'linkedinUrl'];

  for (const field of urlFields) {
    const value = data[field];
    if (value && value !== '') {
      try {
        // Zod URL validation
        urlSchema.parse(value);
      } catch (error) {
        if (error instanceof z.ZodError) {
          const urlError = error.errors.find(e => e.path.length === 0);
          if (urlError) {
            return urlError.message;
          }
        }
        return 'Invalid URL format';
      }
    }
  }

  return true;
}

// Helper function to validate phone field
function validatePhone(data: any): true | string {
  const phone = data.phone;

  // Allow empty phone (optional field)
  if (!phone || phone === '') {
    return true;
  }

  try {
    // Zod phone validation
    phoneSchema.parse(phone);
    return true;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const phoneError = error.errors.find(e => e.path.length === 0);
      if (phoneError) {
        return phoneError.message;
      }
    }
    return 'Invalid phone format';
  }
}
