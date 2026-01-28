import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons, modules } from '@/lib/db/schema';
import { eq, count } from 'drizzle-orm';
import { getUser } from '@/lib/db/queries';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUser();

    if (!user?.id || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: courseId } = await params;
    const body = await request.json();
    const { title, content, videoUrl, durationMinutes, moduleId } = body;

    if (!title || !content || !durationMinutes) {
      return NextResponse.json(
        { error: 'Title, content, and duration are required' },
        { status: 400 }
      );
    }

    // Calculate order index
    if (moduleId) {
      // Get count of lessons in this module
      const [result] = await db
        .select({ count: count() })
        .from(lessons)
        .where(eq(lessons.moduleId, moduleId));

      const orderIndex = result?.count || 0;

      // Create lesson in module
      const [newLesson] = await db
        .insert(lessons)
        .values({
          courseId,
          moduleId,
          title,
          content,
          videoUrl: videoUrl || null,
          durationMinutes: parseInt(durationMinutes),
          orderIndex,
        })
        .returning();

      return NextResponse.json({ lesson: newLesson });
    } else {
      // Unassigned lesson
      const [result] = await db
        .select({ count: count() })
        .from(lessons)
        .where(eq(lessons.courseId, courseId));

      const orderIndex = result?.count || 0;

      const [newLesson] = await db
        .insert(lessons)
        .values({
          courseId,
          title,
          content,
          videoUrl: videoUrl || null,
          durationMinutes: parseInt(durationMinutes),
          orderIndex,
        })
        .returning();

      return NextResponse.json({ lesson: newLesson });
    }
  } catch (error) {
    console.error('Error creating lesson:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
