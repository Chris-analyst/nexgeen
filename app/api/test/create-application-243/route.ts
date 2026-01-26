import { NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { applications, users, cohorts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST() {
  try {
    const user = await getUser();

    // Only allow admins to create test data
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    // Find or create a test user
    let testUser = await db.query.users.findFirst({
      where: eq(users.email, 'test_student_243@example.com'),
    });

    if (!testUser) {
      const [newUser] = await db
        .insert(users)
        .values({
          name: 'Test Student 243',
          email: 'test_student_243@example.com',
          passwordHash: 'hash',
          role: 'student',
        })
        .returning();
      testUser = newUser;
    }

    // Find a cohort to apply to
    const cohort = await db.query.cohorts.findFirst();

    if (!cohort) {
      return NextResponse.json(
        { error: 'No cohort found. Please create a cohort first.' },
        { status: 400 }
      );
    }

    // Create a pending application
    const [application] = await db
      .insert(applications)
      .values({
        userId: testUser.id,
        cohortId: cohort.id,
        status: 'pending',
        appliedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      applicationId: application.id,
      message: 'Test application created for race condition testing',
    });
  } catch (error) {
    console.error('Error creating test application:', error);
    return NextResponse.json(
      { error: 'Failed to create test application' },
      { status: 500 }
    );
  }
}
