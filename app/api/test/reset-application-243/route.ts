import { NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { applications, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function POST(request: Request) {
  try {
    const user = await getUser();

    // Only allow admins to reset test data
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { applicationId } = body;

    if (!applicationId) {
      return NextResponse.json(
        { error: 'applicationId is required' },
        { status: 400 }
      );
    }

    // Reset application to pending status
    const [updatedApplication] = await db
      .update(applications)
      .set({
        status: 'pending',
        reviewedAt: null,
        notes: null,
        updatedAt: new Date(),
      })
      .where(eq(applications.id, applicationId))
      .returning();

    if (!updatedApplication) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      application: updatedApplication,
      message: 'Application reset to pending',
    });
  } catch (error) {
    console.error('Error resetting application:', error);
    return NextResponse.json(
      { error: 'Failed to reset application' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getUser();

    // Only allow admins to delete test data
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const applicationId = searchParams.get('applicationId');

    if (!applicationId) {
      return NextResponse.json(
        { error: 'applicationId is required' },
        { status: 400 }
      );
    }

    // Delete application
    await db
      .delete(applications)
      .where(eq(applications.id, applicationId));

    // Also delete test user if exists
    await db
      .delete(users)
      .where(eq(users.email, 'test_student_243@example.com'));

    return NextResponse.json({
      success: true,
      message: 'Test application and user deleted',
    });
  } catch (error) {
    console.error('Error deleting test data:', error);
    return NextResponse.json(
      { error: 'Failed to delete test data' },
      { status: 500 }
    );
  }
}
