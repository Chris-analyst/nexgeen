import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { lessons } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * PATCH /api/lessons/[id]/draft
 *
 * Saves draft content for a lesson (auto-save functionality).
 * Feature #122: Draft lesson content persists (auto-save)
 */
export async function PATCH(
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

    // Update draft fields
    await db
      .update(lessons)
      .set({
        draftTitle: title?.trim() || null,
        draftContent: content?.trim() || null,
        draftVideoUrl: videoUrl?.trim() || null,
        draftDurationMinutes: durationMinutes || null,
        draftUpdatedAt: new Date(),
      })
      .where(eq(lessons.id, id));

    return NextResponse.json({
      success: true,
      message: 'Draft saved successfully',
      draftUpdatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error saving lesson draft:', error);
    return NextResponse.json(
      { error: 'Failed to save draft' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/lessons/[id]/draft
 *
 * Publishes draft content (moves draft fields to actual fields).
 * Called when user clicks "Save" button.
 */
export async function POST(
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

    // Get current lesson with draft data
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

    // If there's draft data, move it to actual fields
    if (lesson.draftTitle || lesson.draftContent) {
      await db
        .update(lessons)
        .set({
          title: lesson.draftTitle || lesson.title,
          content: lesson.draftContent || lesson.content,
          videoUrl: lesson.draftVideoUrl || lesson.videoUrl,
          durationMinutes: lesson.draftDurationMinutes ?? lesson.durationMinutes,
          draftTitle: null,
          draftContent: null,
          draftVideoUrl: null,
          draftDurationMinutes: null,
          draftUpdatedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(lessons.id, id));

      return NextResponse.json({
        success: true,
        message: 'Lesson published successfully',
      });
    }

    // No draft data, just return success
    return NextResponse.json({
      success: true,
      message: 'No draft to publish',
    });
  } catch (error) {
    console.error('Error publishing lesson draft:', error);
    return NextResponse.json(
      { error: 'Failed to publish draft' },
      { status: 500 }
    );
  }
}
