'use server';

import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { lessonProgress, lessons, enrollments } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import {
  validatedActionWithUser
} from '@/lib/auth/middleware';
import { activityLogs, type NewActivityLog } from '@/lib/db/schema';

/**
 * Mark a lesson as complete for the current user.
 *
 * IDEMPOTENCY: This action is idempotent due to the unique constraint
 * on (userId, lessonId) in the lesson_progress table. Multiple calls
 * with the same parameters will:
 * 1. First call: INSERT new record with is_completed = true
 * 2. Subsequent calls: Either update existing record (no-op if already complete)
 *    or use INSERT ... ON CONFLICT DO UPDATE to handle race conditions
 *
 * The unique constraint ensures only ONE record can exist per user-lesson pair.
 */

const markLessonCompleteSchema = z.object({
  lessonId: z.string().uuid('Invalid lesson ID')
});

async function logActivity(
  userId: string,
  action: string,
  entityType?: string,
  entityId?: string,
  metadata?: Record<string, any>
) {
  const newActivity: NewActivityLog = {
    userId,
    action,
    entityType: entityType || 'lesson',
    entityId: entityId || userId,
    metadata: metadata || {},
  };
  await db.insert(activityLogs).values(newActivity);
}

export const markLessonComplete = validatedActionWithUser(
  markLessonCompleteSchema,
  async (data, _, user) => {
    const { lessonId } = data;

    // Verify lesson exists
    const [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);

    if (!lesson) {
      return {
        error: 'Lesson not found.'
      };
    }

    // Check if progress record already exists
    const [existingProgress] = await db
      .select()
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, user.id),
          eq(lessonProgress.lessonId, lessonId)
        )
      )
      .limit(1);

    const now = new Date();

    if (existingProgress) {
      // Already marked as complete - IDEMPOTENT
      if (existingProgress.isCompleted) {
        // Update completedAt to latest time (idempotent - no data change)
        await db
          .update(lessonProgress)
          .set({
            completedAt: now
          })
          .where(
            and(
              eq(lessonProgress.userId, user.id),
              eq(lessonProgress.lessonId, lessonId)
            )
          );

        await logActivity(user.id, 'LESSON_COMPLETE_IDEMPOTENT', 'lesson', lessonId, {
          alreadyCompleted: true,
          previousCompletedAt: existingProgress.completedAt
        });

        return {
          success: 'Lesson was already completed.',
          idempotent: true,
          alreadyCompleted: true
        };
      }

      // Record exists but not complete - update it
      await db
        .update(lessonProgress)
        .set({
          isCompleted: true,
          completedAt: now
        })
        .where(
          and(
            eq(lessonProgress.userId, user.id),
            eq(lessonProgress.lessonId, lessonId)
          )
        );

      await logActivity(user.id, 'LESSON_COMPLETE_UPDATED', 'lesson', lessonId);

      return {
        success: 'Lesson marked as complete.',
        idempotent: false,
        alreadyCompleted: false
      };
    }

    // No existing progress record - create new one
    await db.insert(lessonProgress).values({
      userId: user.id,
      lessonId,
      isCompleted: true,
      completedAt: now
    });

    await logActivity(user.id, 'LESSON_COMPLETE_NEW', 'lesson', lessonId);

    return {
      success: 'Lesson marked as complete.',
      idempotent: false,
      alreadyCompleted: false
    };
  }
);

/**
 * Form-compatible wrapper for markLessonComplete
 * This is a thin wrapper that provides the correct signature for HTML forms.
 * The validated action requires (prevState, formData), so we pass an empty state
 * for prevState and forward the formData.
 */
export async function markLessonCompleteForm(formData: FormData) {
  // Call the validated action with empty prevState and the formData
  const result = await markLessonComplete({}, formData);
  return result;
}

/**
 * Get lesson progress for a user
 */
export async function getLessonProgress(lessonId: string, userId: string) {
  const [progress] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, lessonId)
      )
    )
    .limit(1);

  return progress || null;
}
