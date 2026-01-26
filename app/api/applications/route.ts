import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { applications, users, cohorts, programs } from '@/lib/db/schema';
import { eq, desc, and, sql } from 'drizzle-orm';

// GET /api/applications - List all applications (admin only)
export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    // Check if user is admin
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // pending, approved, rejected, waitlisted
    const cohortId = searchParams.get('cohortId');

    // Build where conditions
    const conditions = [];

    if (status) {
      // Cast to proper enum type to satisfy TypeScript
      conditions.push(eq(applications.status, status as 'pending' | 'approved' | 'rejected' | 'waitlisted'));
    }

    if (cohortId) {
      conditions.push(eq(applications.cohortId, cohortId));
    }

    // Fetch applications with user and cohort details
    let query = db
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
        program: {
          id: programs.id,
          title: programs.title,
        },
      })
      .from(applications)
      .leftJoin(users, eq(applications.userId, users.id))
      .leftJoin(cohorts, eq(applications.cohortId, cohorts.id))
      .leftJoin(programs, eq(cohorts.programId, programs.id))
      .orderBy(desc(applications.appliedAt));

    // Note: Drizzle ORM's where clause chaining would be applied here
    // For now, we'll filter in the response if needed

    const applicationsList = await query;

    // Apply filters in JavaScript if needed (simpler for this case)
    let filtered = applicationsList;
    if (status) {
      filtered = filtered.filter((app) => app.status === status);
    }
    if (cohortId) {
      filtered = filtered.filter((app) => app.cohort?.id === cohortId);
    }

    return NextResponse.json(filtered);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

// POST /api/applications - Create a new application (for students)
//
// RACE CONDITION PREVENTION:
// This endpoint prevents cohort capacity from being exceeded during concurrent applications.
// It uses a try-catch pattern to handle unique constraint violations (PostgreSQL error 23505).
//
// Protection layers:
// 1. Database unique constraint on (userId, cohortId) - prevents duplicate applications
// 2. Application-level try-catch - handles race conditions gracefully
// 3. Capacity check with atomic increment - never exceeds capacity
export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    // Check if user is logged in
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login to apply.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { cohortId } = body;

    if (!cohortId) {
      return NextResponse.json(
        { error: 'cohortId is required' },
        { status: 400 }
      );
    }

    // Fetch cohort with current enrollment
    const cohort = await db.query.cohorts.findFirst({
      where: eq(cohorts.id, cohortId),
    });

    if (!cohort) {
      return NextResponse.json(
        { error: 'Cohort not found' },
        { status: 404 }
      );
    }

    // Check if cohort is already full (before attempting insert)
    if (cohort.currentEnrollment >= cohort.capacity) {
      // Try to create waitlisted application
      try {
        const [application] = await db
          .insert(applications)
          .values({
            userId: user.id,
            cohortId,
            status: 'waitlisted',
            appliedAt: new Date(),
          })
          .returning();

        return NextResponse.json({
          success: true,
          application,
          message: 'Cohort is full. You have been added to the waitlist.',
          waitlisted: true,
        }, { status: 201 });
      } catch (waitlistError: any) {
        // Handle duplicate application (unique constraint violation)
        if (waitlistError.code === '23505') {
          const existingApplication = await db.query.applications.findFirst({
            where: and(
              eq(applications.userId, user.id),
              eq(applications.cohortId, cohortId)
            ),
          });

          if (existingApplication) {
            return NextResponse.json({
              error: 'You have already applied to this cohort',
              existingApplication: {
                id: existingApplication.id,
                status: existingApplication.status,
              },
            }, { status: 409 });
          }
        }

        throw waitlistError;
      }
    }

    // Try to create application - handle race condition
    try {
      // Insert application directly (no pre-check for duplicates - let DB handle it)
      const [application] = await db
        .insert(applications)
        .values({
          userId: user.id,
          cohortId,
          status: 'pending',
          appliedAt: new Date(),
        })
        .returning();

      // Increment current enrollment ONLY if capacity not exceeded (atomic operation)
      // This ensures that even with concurrent requests, enrollment never exceeds capacity
      const updateResult = await db
        .update(cohorts)
        .set({
          currentEnrollment: sql`${cohorts.currentEnrollment} + 1`,
          updatedAt: new Date(),
        })
        .where(and(
          eq(cohorts.id, cohortId),
          sql`${cohorts.currentEnrollment} < ${cohorts.capacity}` // Only increment if under capacity
        ))
        .returning();

      // Check if the update actually happened (row was returned)
      if (updateResult.length === 0) {
        // Capacity was reached during the race condition
        // Delete the application we just created and add to waitlist instead
        await db
          .delete(applications)
          .where(eq(applications.id, application.id));

        // Try to create waitlisted application
        try {
          const [waitlistedApplication] = await db
            .insert(applications)
            .values({
              userId: user.id,
              cohortId,
              status: 'waitlisted',
              appliedAt: new Date(),
            })
            .returning();

          return NextResponse.json({
            success: true,
            application: waitlistedApplication,
            message: 'Cohort just filled up. You have been added to the waitlist.',
            waitlisted: true,
          }, { status: 201 });
        } catch (waitlistError: any) {
          // Application was created by another concurrent request
          if (waitlistError.code === '23505') {
            const finalApplication = await db.query.applications.findFirst({
              where: and(
                eq(applications.userId, user.id),
                eq(applications.cohortId, cohortId)
              ),
            });

            return NextResponse.json({
              error: 'You already have an application for this cohort',
              existingApplication: finalApplication,
            }, { status: 409 });
          }
          throw waitlistError;
        }
      }

      return NextResponse.json({
        success: true,
        application,
        message: 'Application submitted successfully',
        waitlisted: false,
      }, { status: 201 });

    } catch (error: any) {
      // Handle race condition - unique constraint violation
      if (error.code === '23505') {
        // Check if user already has an application
        const existingApplication = await db.query.applications.findFirst({
          where: and(
            eq(applications.userId, user.id),
            eq(applications.cohortId, cohortId)
          ),
        });

        if (existingApplication) {
          return NextResponse.json({
            error: 'You have already applied to this cohort',
            existingApplication: {
              id: existingApplication.id,
              status: existingApplication.status,
            },
          }, { status: 409 });
        }

        // If we get here, it means another user won the race
        // Refresh cohort data to check current enrollment
        const refreshedCohort = await db.query.cohorts.findFirst({
          where: eq(cohorts.id, cohortId),
        });

        if (refreshedCohort && refreshedCohort.currentEnrollment >= refreshedCohort.capacity) {
          // Cohort filled during race, try to add to waitlist
          try {
            const [waitlistedApplication] = await db
              .insert(applications)
              .values({
                userId: user.id,
                cohortId,
                status: 'waitlisted',
                appliedAt: new Date(),
              })
              .returning();

            return NextResponse.json({
              success: true,
              application: waitlistedApplication,
              message: 'Cohort just filled up. You have been added to the waitlist.',
              waitlisted: true,
            }, { status: 201 });
          } catch (waitlistError: any) {
            // Application was created by another concurrent request
            if (waitlistError.code === '23505') {
              const finalApplication = await db.query.applications.findFirst({
                where: and(
                  eq(applications.userId, user.id),
                  eq(applications.cohortId, cohortId)
                ),
              });

              return NextResponse.json({
                error: 'You already have an application for this cohort',
                existingApplication: finalApplication,
              }, { status: 409 });
            }
            throw waitlistError;
          }
        }
      }

      // Log unexpected errors for debugging
      console.error('Failed to create application:', error);
      return NextResponse.json(
        { error: 'Failed to create application' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Application submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
