import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();

    const {
      programId,
      title,
      description,
      level,
      category,
      language,
      price,
      hasCertificate,
      learningOutcomes,
      prerequisites,
    } = body;

    // Validate required fields
    if (!programId || !title || !description || !price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create course
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId,
        title,
        description,
        level,
        category,
        language,
        price: price.toString(),
        hasCertificate: hasCertificate || false,
        learningOutcomes: learningOutcomes || [],
        prerequisites: prerequisites || null,
        durationMinutes: 0, // Will be calculated from lessons
        orderIndex: 0,
      })
      .returning();

    return NextResponse.json({ course: newCourse });
  } catch (error) {
    console.error('Error creating course:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
