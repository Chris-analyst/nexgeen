import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/lessons/[id]
 *
 * Returns a single lesson with draft data if available.
 * Feature #122: Draft lesson content persists (auto-save)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid lesson ID format' },
        { status: 400 }
      );
    }

    // Get lesson with draft data
    const lessonData = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);

    if (lessonData.length === 0) {
      return NextResponse.json(
        { error: 'Lesson not found' },
        { status: 404 }
      );
    }

    const lesson = lessonData[0];

    // Return lesson data, preferring draft fields if they exist
    return NextResponse.json({
      id: String(lesson.id),
      courseId: String(lesson.courseId),
      // Use draft data if available, otherwise use published data
      title: lesson.draftTitle || lesson.title,
      content: lesson.draftContent || lesson.content,
      videoUrl: lesson.draftVideoUrl || lesson.videoUrl,
      durationMinutes: lesson.draftDurationMinutes ?? lesson.durationMinutes,
      orderIndex: Number(lesson.orderIndex),
      resources: lesson.resources,
      moduleId: lesson.moduleId ? String(lesson.moduleId) : null,
      // Draft metadata
      draftUpdatedAt: lesson.draftUpdatedAt?.toISOString() || null,
      hasDraft: !!(lesson.draftTitle || lesson.draftContent),
      // Published data (for reference)
      publishedTitle: lesson.title,
      publishedContent: lesson.content,
      createdAt: lesson.createdAt.toISOString(),
      updatedAt: lesson.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Error fetching lesson:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lesson' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/lessons/[id]
 *
 * Updates a lesson directly (used for curriculum builder).
 * Draft functionality is handled by PATCH /api/lessons/[id]/draft
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, content, videoUrl, durationMinutes } = body;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: 'Invalid lesson ID format' },
        { status: 400 }
      );
    }

    // Verify lesson exists
    const lesson = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);

    if (lesson.length === 0) {
      return NextResponse.json(
        { error: 'Lesson not found' },
        { status: 404 }
      );
    }

    // Update lesson (direct update, not draft)
    await db
      .update(lessons)
      .set({
        title: title?.trim(),
        content: content?.trim() || '',
        videoUrl: videoUrl?.trim() || null,
        durationMinutes: durationMinutes || 0,
        updatedAt: new Date(),
      })
      .where(eq(lessons.id, id));

    return NextResponse.json({
      success: true,
      message: 'Lesson updated successfully',
    });
  } catch (error) {
    console.error('Error updating lesson:', error);
    return NextResponse.json(
      { error: 'Failed to update lesson' },
      { status: 500 }
    );
  }
}
