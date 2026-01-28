import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { jobApplications, jobs, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

/**
 * POST /api/jobs/[id]/apply
 *
 * Handle job applications for a specific job
 *
 * Request body:
 * - applicantName: string (optional - will use user's name if authenticated)
 * - email: string (optional - will use user's email if authenticated)
 * - resumeUrl: string (optional)
 * - coverLetter: string (optional)
 *
 * Behavior:
 * 1. Validates job exists and is active
 * 2. Checks if user is authenticated
 * 3. If authenticated, creates application with user_id
 * 4. If not authenticated, returns 401 with redirect to login
 * 5. Logs application for admin visibility
 * 6. Returns success response with application ID
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params;

    // Validate job exists and is active
    const job = await db.query.jobs.findFirst({
      where: eq(jobs.id, jobId),
    });

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    if (job.status !== 'active') {
      return NextResponse.json(
        { error: 'This job is no longer accepting applications' },
        { status: 400 }
      );
    }

    // Check if user is authenticated
    const user = await getUser();

    if (!user) {
      // User is not authenticated - return 401 with redirect info
      return NextResponse.json(
        {
          error: 'Authentication required',
          redirectTo: `/sign-in?redirect=/jobs/${jobId}`,
        },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const {
      applicantName,
      email,
      resumeUrl,
      coverLetter,
    } = body;

    // Use user's name/email if not provided in request
    const finalApplicantName = applicantName || user.name;
    const finalEmail = email || user.email;

    // Validate required fields
    if (!finalApplicantName || !finalEmail) {
      return NextResponse.json(
        { error: 'Applicant name and email are required' },
        { status: 400 }
      );
    }

    // Check if user has already applied to this job
    const existingApplication = await db.query.jobApplications.findFirst({
      where: and(
        eq(jobApplications.jobId, jobId),
        eq(jobApplications.userId, user.id)
      ),
    });

    if (existingApplication) {
      return NextResponse.json(
        {
          error: 'You have already applied to this job',
          existingApplication: {
            id: existingApplication.id,
            status: existingApplication.status,
            appliedAt: existingApplication.createdAt,
          },
        },
        { status: 409 }
      );
    }

    // Create job application record
    const [application] = await db
      .insert(jobApplications)
      .values({
        jobId,
        userId: user.id,
        applicantName: finalApplicantName,
        email: finalEmail,
        resumeUrl: resumeUrl || null,
        coverLetter: coverLetter || null,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    // Log new application for admin visibility
    // TODO: Implement notification system when notifications table is available
    console.log(`[Job Application] New application from ${finalApplicantName} (${finalEmail}) for job: ${job.title} at ${job.company}`);
    console.log(`[Job Application] Application ID: ${application.id}, User ID: ${user.id}, Job ID: ${jobId}`);

    return NextResponse.json({
      success: true,
      applicationId: application.id,
      message: 'Application submitted successfully',
      application: {
        id: application.id,
        status: application.status,
        appliedAt: application.createdAt,
      },
    }, { status: 201 });

  } catch (error) {
    console.error('Job application submission error:', error);

    // Handle specific database errors
    if (error && typeof error === 'object' && 'code' in error) {
      const dbError = error as { code: string; detail?: string };

      // Unique constraint violation
      if (dbError.code === '23505') {
        return NextResponse.json(
          { error: 'You have already applied to this job' },
          { status: 409 }
        );
      }

      // Foreign key violation
      if (dbError.code === '23503') {
        return NextResponse.json(
          { error: 'Invalid job or user reference' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to submit application. Please try again.' },
      { status: 500 }
    );
  }
}
