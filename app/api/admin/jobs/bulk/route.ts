import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/session';
import { db } from '@/lib/db/drizzle';
import { jobs } from '@/lib/db/schema';
import { inArray, eq } from 'drizzle-orm';

// PATCH /api/admin/jobs/bulk - Bulk update jobs (publish/unpublish)
export async function PATCH(request: NextRequest) {
  try {
    // Verify authentication and admin role
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(sessionCookie.value);

    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { jobIds, action } = body;

    // Validate input
    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      return NextResponse.json(
        { error: 'jobIds must be a non-empty array' },
        { status: 400 }
      );
    }

    if (action !== 'publish' && action !== 'unpublish') {
      return NextResponse.json(
        { error: 'action must be either "publish" or "unpublish"' },
        { status: 400 }
      );
    }

    // Determine new status based on action
    const newStatus = action === 'publish' ? 'active' : 'closed';

    // Update jobs
    const updatedJobs = await db
      .update(jobs)
      .set({
        status: newStatus,
        updatedAt: new Date(),
      })
      .where(inArray(jobs.id, jobIds))
      .returning({ id: jobs.id });

    return NextResponse.json({
      success: true,
      updatedCount: updatedJobs.length,
      message: `Successfully ${action}ed ${updatedJobs.length} job(s)`,
    });
  } catch (error) {
    console.error('Error bulk updating jobs:', error);
    return NextResponse.json(
      { error: 'Failed to update jobs' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/jobs/bulk - Bulk delete jobs
export async function DELETE(request: NextRequest) {
  try {
    // Verify authentication and admin role
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(sessionCookie.value);

    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { jobIds } = body;

    // Validate input
    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      return NextResponse.json(
        { error: 'jobIds must be a non-empty array' },
        { status: 400 }
      );
    }

    // Delete jobs
    const deletedJobs = await db
      .delete(jobs)
      .where(inArray(jobs.id, jobIds))
      .returning({ id: jobs.id });

    return NextResponse.json({
      success: true,
      deletedCount: deletedJobs.length,
      message: `Successfully deleted ${deletedJobs.length} job(s)`,
    });
  } catch (error) {
    console.error('Error bulk deleting jobs:', error);
    return NextResponse.json(
      { error: 'Failed to delete jobs' },
      { status: 500 }
    );
  }
}
