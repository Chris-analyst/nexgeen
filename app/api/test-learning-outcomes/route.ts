import { NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { courses } from '@/lib/db/schema';

export async function GET() {
  try {
    const course = await db.select({
      id: courses.id,
      title: courses.title,
      learningOutcomes: courses.learningOutcomes
    }).from(courses).limit(1);

    return NextResponse.json(course[0]);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
