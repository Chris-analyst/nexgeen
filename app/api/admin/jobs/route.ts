import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/session';
import { db } from '@/lib/db/drizzle';
import { jobs } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';

// GET /api/admin/jobs - Fetch all jobs
export async function GET(request: NextRequest) {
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

    // Fetch all jobs ordered by creation date
    const allJobs = await db.query.jobs.findMany({
      orderBy: [desc(jobs.createdAt)],
    });

    return NextResponse.json({
      jobs: allJobs,
      count: allJobs.length,
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}
