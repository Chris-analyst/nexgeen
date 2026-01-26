import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { consultations } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, and } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    // Only admins can reschedule consultations
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: consultationId } = await params;
    const body = await request.json();
    const { preferredDate, preferredTime } = body;

    // Validation
    if (!preferredDate || !preferredTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate date is not in the past
    const [year, month, day] = preferredDate.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return NextResponse.json(
        { error: 'Date must be in the future' },
        { status: 400 }
      );
    }

    // Check if consultation exists
    const existing = await db.query.consultations.findFirst({
      where: eq(consultations.id, consultationId),
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Consultation not found' },
        { status: 404 }
      );
    }

    // Update consultation
    const [updated] = await db
      .update(consultations)
      .set({
        preferredDate,
        preferredTime,
        // Reset status to pending if it was overdue
        status: existing.status === 'overdue' ? 'pending' : existing.status,
        updatedAt: new Date(),
      })
      .where(eq(consultations.id, consultationId))
      .returning();

    // TODO: Send notification email to user about reschedule

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to reschedule consultation:', error);
    return NextResponse.json(
      { error: 'Failed to reschedule consultation' },
      { status: 500 }
    );
  }
}
