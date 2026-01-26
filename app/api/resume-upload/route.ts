import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { uploadResume, deleteResume } from '@/lib/utils/resume-upload';
import { db } from '@/lib/db/drizzle';
import { candidateProfiles } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// POST - Upload resume file
export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse the incoming form data
    const formData = await request.formData();
    const file = formData.get('resume') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Get existing profile to check for old resume (for cleanup)
    const existingProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    const oldResumeUrl = existingProfile?.resumeUrl;

    // Upload the new file
    const result = await uploadResume(file);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    // Delete old resume file if it exists (prevent orphaned files)
    // This is done AFTER successful upload to ensure we always have a file
    if (oldResumeUrl && oldResumeUrl !== result.url) {
      try {
        await deleteResume(oldResumeUrl);
        console.log(`✅ Deleted old resume: ${oldResumeUrl}`);
      } catch (error) {
        // Log but don't fail - cleanup is best-effort
        console.error('⚠️  Failed to delete old resume:', error);
      }
    }

    return NextResponse.json({
      success: true,
      url: result.url
    });
  } catch (error) {
    console.error('Failed to upload resume:', error);
    return NextResponse.json(
      { error: 'Failed to upload resume' },
      { status: 500 }
    );
  }
}
