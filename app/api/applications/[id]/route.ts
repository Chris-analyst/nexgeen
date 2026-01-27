import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { applications, users, cohorts, enrollments, programs, activityLogs } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

// GET /api/applications/[id] - Get application details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    // Check if user is admin
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { id: applicationId } = await params;

    // Fetch application with user and cohort details
    const application = await db
      .select({
        id: applications.id,
        status: applications.status,
        appliedAt: applications.appliedAt,
        reviewedAt: applications.reviewedAt,
        notes: applications.notes,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
        cohort: {
          id: cohorts.id,
          name: cohorts.name,
          startDate: cohorts.startDate,
          endDate: cohorts.endDate,
          capacity: cohorts.capacity,
          currentEnrollment: cohorts.currentEnrollment,
        },
      })
      .from(applications)
      .leftJoin(users, eq(applications.userId, users.id))
      .leftJoin(cohorts, eq(applications.cohortId, cohorts.id))
      .where(eq(applications.id, applicationId))
      .limit(1);

    if (!application || application.length === 0) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(application[0]);
  } catch (error) {
    console.error('Error fetching application:', error);
    return NextResponse.json(
      { error: 'Failed to fetch application' },
      { status: 500 }
    );
  }
}

// PATCH /api/applications/[id] - Update application status (approve/reject)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    // Check if user is admin
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { id: applicationId } = await params;
    const body = await request.json();
    const { status, notes } = body;

    // Validate status
    if (!['approved', 'rejected', 'waitlisted'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be approved, rejected, or waitlisted.' },
        { status: 400 }
      );
    }

    // RACE CONDITION PREVENTION:
    // Use a single atomic UPDATE with a WHERE clause that checks the current status
    // This ensures that only one request can update from "pending" to a final state
    const updateResult = await db
      .update(applications)
      .set({
        status: status as 'approved' | 'rejected' | 'waitlisted',
        reviewedAt: new Date(),
        notes: notes || null,
      })
      .where(
        and(
          eq(applications.id, applicationId),
          // CRITICAL: Only update if still pending (race condition protection)
          eq(applications.status, 'pending')
        )
      )
      .returning();

    // If no rows were updated, it means the application was already processed
    if (!updateResult || updateResult.length === 0) {
      // Fetch the current application to see what happened
      const existingApplication = await db
        .select()
        .from(applications)
        .where(eq(applications.id, applicationId))
        .limit(1);

      if (existingApplication && existingApplication.length > 0) {
        const currentStatus = existingApplication[0].status;
        return NextResponse.json(
          {
            error: `Application already ${currentStatus}`,
            message: `This application was already ${currentStatus} by another admin.`,
            currentStatus,
          },
          { status: 409 } // 409 Conflict - someone else already processed it
        );
      }

      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // If status is approved, update cohort enrollment AND create enrollment record
    if (status === 'approved') {
      const application = updateResult[0];

      // Get cohort and program details
      const cohort = await db.query.cohorts.findFirst({
        where: eq(cohorts.id, application.cohortId),
        with: {
          program: true,
        },
      });

      if (cohort) {
        // Increment cohort current enrollment
        await db
          .update(cohorts)
          .set({
            currentEnrollment: cohort.currentEnrollment + 1,
          })
          .where(eq(cohorts.id, application.cohortId));

        // Create enrollment record for the student
        // Feature #85: Complete instructor-led application flow
        // When application is approved, automatically create enrollment
        try {
          const [enrollment] = await db
            .insert(enrollments)
            .values({
              userId: application.userId,
              programId: cohort.programId,
              cohortId: application.cohortId,
              status: 'active',
              progressPercentage: 0,
              enrolledAt: new Date(),
            })
            .returning();

          console.log(`Created enrollment ${enrollment.id} for approved application ${application.id}`);

          // Log the activity
          await db.insert(activityLogs).values({
            userId: application.userId,
            action: 'ENROLLMENT_CREATED',
            entityType: 'enrollment',
            entityId: enrollment.id,
            metadata: {
              programId: cohort.programId,
              programTitle: cohort.program.title,
              cohortId: application.cohortId,
              cohortName: cohort.name,
              applicationId: application.id,
              viaApplication: true,
            },
          });

        } catch (enrollmentError: any) {
          // Log error but don't fail the approval
          // Enrollment might already exist (duplicate application approval)
          console.error('Failed to create enrollment for approved application:', enrollmentError);

          // Check if it's a unique constraint violation (enrollment already exists)
          if (enrollmentError.code === '23505') {
            console.log('Enrollment already exists for this user/program combination');
          } else {
            // For other errors, still log but continue
            console.error('Unexpected error creating enrollment:', enrollmentError);
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      application: updateResult[0],
      message: `Application ${status} successfully`,
    });
  } catch (error) {
    console.error('Error updating application:', error);
    return NextResponse.json(
      { error: 'Failed to update application' },
      { status: 500 }
    );
  }
}
