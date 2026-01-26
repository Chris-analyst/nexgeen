import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { uploadResume, deleteResume } from '@/lib/utils/resume-upload';
import { acquireUploadLock, releaseUploadLock } from '@/lib/utils/upload-lock';
import { db } from '@/lib/db/drizzle';
import { candidateProfiles } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// POST - Upload resume file
export async function POST(request: NextRequest) {
  let user: Awaited<ReturnType<typeof getUser>> | null = null;
  let lockAcquired = false;

  try {
    user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Feature #245: Acquire upload lock to prevent concurrent uploads
    // This prevents race conditions where two uploads overwrite each other
    lockAcquired = acquireUploadLock(user.id);

    if (!lockAcquired) {
      return NextResponse.json(
        { error: 'An upload is already in progress. Please wait for it to complete.' },
        { status: 429 } // 429 Too Many Requests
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

    // Upload the new file (now with cryptographically unique filename)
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
  } finally {
    // Feature #245: Always release the lock, even on error
    if (lockAcquired && user) {
      releaseUploadLock(user.id);
    }
  }
}
