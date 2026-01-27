import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/db/queries';
import { db } from '@/lib/db/drizzle';
import { certificates, enrollments, programs, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

/**
 * GET /api/certificates/[userId]/[programId]
 *
 * Returns certificate details for a user and program.
 * This endpoint verifies ownership before returning certificate data.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string; programId: string }> }
) {
  const { userId, programId } = await params;
  const currentUser = await getUser();

  // Authentication check
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Authorization check: Users can only view their own certificates (or admins can view any)
  if (currentUser.role !== 'admin' && currentUser.id !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Get certificate with enrollment and program details
    const [certificate] = await db
      .select({
        certificate: certificates,
        program: programs,
        enrollment: enrollments,
        user: users,
      })
      .from(certificates)
      .innerJoin(programs, eq(certificates.programId, programs.id))
      .innerJoin(enrollments, eq(certificates.programId, enrollments.programId))
      .innerJoin(users, eq(certificates.userId, users.id))
      .where(
        and(
          eq(certificates.userId, userId),
          eq(certificates.programId, programId)
        )
      )
      .limit(1);

    if (!certificate) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      );
    }

    // Return certificate details
    return NextResponse.json({
      id: certificate.certificate.id,
      userId: certificate.certificate.userId,
      programId: certificate.certificate.programId,
      certificateUrl: certificate.certificate.certificateUrl,
      issuedAt: certificate.certificate.issuedAt,
      program: {
        id: certificate.program.id,
        title: certificate.program.title,
        description: certificate.program.description,
      },
      user: {
        name: certificate.user.name,
        email: certificate.user.email,
      },
      enrollment: {
        completedAt: certificate.enrollment.completedAt,
      },
    });
  } catch (error) {
    console.error('Error fetching certificate:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
