import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { consultations } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, topic, preferredDate, preferredTime, durationMinutes, notes } = body;

    // Validation
    if (!type || !topic || !preferredDate || !preferredTime || !durationMinutes) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate duration is a number within reasonable bounds (15-120 minutes)
    const duration = parseInt(durationMinutes);
    if (isNaN(duration) || duration < 15 || duration > 120) {
      return NextResponse.json(
        { error: 'Duration must be between 15 and 120 minutes' },
        { status: 400 }
      );
    }

    // Validate date is not in the past
    // Parse the date string (YYYY-MM-DD) and normalize to midnight local time
    const [year, month, day] = preferredDate.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day); // month is 0-indexed
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return NextResponse.json(
        { error: 'Date must be in the future' },
        { status: 400 }
      );
    }

    // Create consultation
    const [consultation] = await db
      .insert(consultations)
      .values({
        userId: user.id,
        type,
        topic,
        preferredDate,
        preferredTime,
        durationMinutes,
        notes,
        status: 'pending',
      })
      .returning();

    return NextResponse.json(consultation, { status: 201 });
  } catch (error) {
    console.error('Failed to create consultation:', error);
    return NextResponse.json(
      { error: 'Failed to create consultation' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Admin can see all consultations, users can only see their own
    if (user.role === 'admin') {
      const allConsultations = await db.query.consultations.findMany({
        orderBy: (consultations, { desc }) => [desc(consultations.createdAt)],
      });
      return NextResponse.json(allConsultations);
    } else {
      const userConsultations = await db.query.consultations.findMany({
        where: eq(consultations.userId, user.id),
        orderBy: (consultations, { desc }) => [desc(consultations.createdAt)],
      });
      return NextResponse.json(userConsultations);
    }
  } catch (error) {
    console.error('Failed to fetch consultations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch consultations' },
      { status: 500 }
    );
  }
}
