import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { cohorts, programs } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { eq, and, lt } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { programId, name, startDate, endDate, capacity } = body;

    // Validation
    if (!programId || !name || !startDate || !endDate || !capacity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify program exists and is instructor-led
    const program = await db.query.programs.findFirst({
      where: eq(programs.id, programId),
    });

    if (!program) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      );
    }

    if (program.type !== 'instructor_led' && program.type !== 'both') {
      return NextResponse.json(
        { error: 'Cohorts can only be created for instructor-led programs' },
        { status: 400 }
      );
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return NextResponse.json(
        { error: 'Start date cannot be in the past' },
        { status: 400 }
      );
    }

    if (end <= start) {
      return NextResponse.json(
        { error: 'End date must be after start date' },
        { status: 400 }
      );
    }

    // Create cohort
    const [cohort] = await db
      .insert(cohorts)
      .values({
        programId,
        name,
        startDate: startDate, // Use string, not Date object
        endDate: endDate,     // Use string, not Date object
        capacity,
        currentEnrollment: 0,
        status: 'upcoming',
      })
      .returning();

    return NextResponse.json(cohort, { status: 201 });
  } catch (error) {
    console.error('Failed to create cohort:', error);
    return NextResponse.json(
      { error: 'Failed to create cohort' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const cohortsList = await db.query.cohorts.findMany({
      with: {
        program: true,
      },
      orderBy: (cohorts, { desc }) => [desc(cohorts.createdAt)],
    });

    return NextResponse.json(cohortsList);
  } catch (error) {
    console.error('Failed to fetch cohorts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cohorts' },
      { status: 500 }
    );
  }
}
