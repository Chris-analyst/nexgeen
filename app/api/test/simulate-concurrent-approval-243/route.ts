import { NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { applications } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';

/**
 * Test endpoint to simulate concurrent approval requests
 *
 * This endpoint makes 5 concurrent PATCH requests to approve the same application
 * to test race condition prevention.
 */
export async function POST(request: Request) {
  try {
    const user = await getUser();

    // Only allow admins to run tests
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { applicationId, action = 'approve' } = body;

    if (!applicationId) {
      return NextResponse.json(
        { error: 'applicationId is required' },
        { status: 400 }
      );
    }

    // Verify application exists and is pending
    const application = await db.query.applications.findFirst({
      where: eq(applications.id, applicationId),
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    if (application.status !== 'pending') {
      return NextResponse.json(
        {
          error: 'Application is not pending',
          currentStatus: application.status,
          message: 'Please reset application to pending before testing',
        },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const targetStatus = action === 'approve' ? 'approved' : 'rejected';

    // Make 5 concurrent requests
    const promises = Array.from({ length: 5 }, (_, i) =>
      fetch(`${baseUrl}/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          // Note: In server-side test, cookies aren't automatically sent
          // In real browser testing, cookies would be included
        },
        body: JSON.stringify({
          status: targetStatus,
        }),
      }).then(async (response) => ({
        index: i,
        status: response.status,
        data: await response.json(),
      }))
    );

    const results = await Promise.all(promises);

    // Analyze results
    let successCount = 0;
    let conflictCount = 0;
    let errorCount = 0;
    const finalStatus = results.find((r) => r.status === 200)?.data.application?.status;

    results.forEach((result) => {
      if (result.status === 200 && result.data.success) {
        successCount++;
      } else if (result.status === 409) {
        conflictCount++;
      } else {
        errorCount++;
      }
    });

    return NextResponse.json({
      success: true,
      testResults: {
        totalRequests: 5,
        successful: successCount,
        conflicts: conflictCount,
        errors: errorCount,
        finalStatus,
        results: results.map((r) => ({
          index: r.index,
          status: r.status,
          success: r.data.success,
          error: r.data.error,
          message: r.data.message,
        })),
      },
      summary:
        successCount === 1 && conflictCount === 4
          ? '✅ PASS: Race condition prevented - exactly one request succeeded'
          : successCount > 1
          ? '❌ FAIL: Multiple requests succeeded - race condition NOT prevented'
          : successCount === 0
          ? '❌ FAIL: No requests succeeded'
          : '⚠️  WARNING: Unexpected result pattern',
    });
  } catch (error) {
    console.error('Error simulating concurrent requests:', error);
    return NextResponse.json(
      { error: 'Failed to simulate concurrent requests' },
      { status: 500 }
    );
  }
}
