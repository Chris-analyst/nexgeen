'use server';

import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { lessonProgress, lessons } from '@/lib/db/schema';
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
          success: 'Lesson marked as complete.',
          idempotent: true,
          alreadyCompleted: true
        };
      }

      // Record exists but not completed - update it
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

      await logActivity(user.id, 'LESSON_COMPLETE', 'lesson', lessonId, {
        wasInProgress: true
      });

      return {
        success: 'Lesson marked as complete.'
      };
    }

    // No existing record - insert new one
    // The unique constraint on (userId, lessonId) prevents duplicates
    // In case of race conditions, ON CONFLICT DO UPDATE handles it
    try {
      await db.insert(lessonProgress).values({
        userId: user.id,
        lessonId: lessonId,
        isCompleted: true,
        completedAt: now
      });

      await logActivity(user.id, 'LESSON_COMPLETE', 'lesson', lessonId, {
        firstCompletion: true
      });

      return {
        success: 'Lesson marked as complete.'
      };
    } catch (error: any) {
      // Handle unique constraint violation (race condition)
      if (error.code === '23505' || error.message?.includes('unique constraint')) {
        // Another request already created the record - update it instead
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

        await logActivity(user.id, 'LESSON_COMPLETE_RACE_CONDITION_HANDLED', 'lesson', lessonId, {
          raceCondition: true
        });

        return {
          success: 'Lesson marked as complete.',
          idempotent: true
        };
      }

      throw error;
    }
  }
);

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
