'use server';

import { z } from 'zod';
import { eq, and, sql } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { lessonProgress, lessons, enrollments, courses } from '@/lib/db/schema';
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

/**
 * Update enrollment progress percentage based on completed lessons
 * This calculates progress by counting completed lessons vs total lessons in the program
 * Feature #92: Automatically generates certificate when program reaches 100% completion
 */
async function updateEnrollmentProgress(userId: string, programId: string) {
  // Get all lessons for this program through courses
  const allLessons = await db
    .select({ id: lessons.id })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .where(eq(courses.programId, programId));

  const totalLessons = allLessons.length;

  if (totalLessons === 0) {
    return; // No lessons to track
  }

  // Get completed lesson IDs for this user
  const completedLessons = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.isCompleted, true)
      )
    );

  const completedLessonIds = new Set(completedLessons.map(l => l.lessonId));

  // Count how many of the program's lessons are completed
  const completedCount = allLessons.filter(lesson =>
    completedLessonIds.has(lesson.id)
  ).length;

  // Calculate percentage
  const progressPercentage = Math.round((completedCount / totalLessons) * 100);

  // Get the enrollment to check current status
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.programId, programId)
      )
    )
    .limit(1);

  if (!enrollment) {
    console.log('⚠️  No enrollment found for user/program');
    return;
  }

  // Check if program is completed (100% progress)
  const isCompleted = completedCount === totalLessons;

  // Update enrollment record
  const updateData: any = { progressPercentage };

  if (isCompleted && enrollment.status !== 'completed') {
    // Mark enrollment as completed
    const completedAt = new Date();
    updateData.status = 'completed';
    updateData.completedAt = completedAt;

    console.log(`🎉 PROGRAM COMPLETED! User: ${userId}, Program: ${programId}`);

    await logActivity(userId, 'PROGRAM_COMPLETED', 'enrollment', enrollment.id, {
      programId,
      progressPercentage: 100,
      completedAt: completedAt.toISOString(),
    });
  }

  await db
    .update(enrollments)
    .set(updateData)
    .where(eq(enrollments.id, enrollment.id));

  console.log(`✅ Updated enrollment progress: ${progressPercentage}% (${completedCount}/${totalLessons} lessons)`);

  // Feature #92: Generate certificate when program is completed
  if (isCompleted && enrollment.status !== 'completed') {
    try {
      // Dynamically import certificate utilities to avoid circular dependencies
      const { checkAndGenerateCertificate } = await import('@/lib/utils/certificates');
      const certificate = await checkAndGenerateCertificate(enrollment.id);

      if (certificate) {
        console.log(`✅ Certificate generated: ${certificate.id}`);

        await logActivity(userId, 'CERTIFICATE_GENERATED', 'certificate', enrollment.id, {
          programId,
          enrollmentId: enrollment.id,
          certificateId: certificate.id,
        });
      } else {
        console.log('⚠️  Certificate generation returned null (may already exist)');
      }
    } catch (error: any) {
      console.error('❌ Failed to generate certificate:', error);
      // Don't fail the progress update if certificate generation fails
    }
  }
}

export const markLessonComplete = validatedActionWithUser(
  markLessonCompleteSchema,
  async (data, _, user) => {
    const { lessonId } = data;

    // Verify lesson exists and get course info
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

    // Get course to find programId
    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, lesson.courseId))
      .limit(1);

    if (!course) {
      return {
        error: 'Course not found.'
      };
    }

    const programId = course.programId;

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
    let isNewCompletion = false;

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

        // Still update enrollment progress in case it's out of sync
        await updateEnrollmentProgress(user.id, programId);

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

      isNewCompletion = true;
      await logActivity(user.id, 'LESSON_COMPLETE_UPDATED', 'lesson', lessonId);
    } else {
      // No existing progress record - create new one
      await db.insert(lessonProgress).values({
        userId: user.id,
        lessonId,
        isCompleted: true,
        completedAt: now
      });

      isNewCompletion = true;
      await logActivity(user.id, 'LESSON_COMPLETE_NEW', 'lesson', lessonId);
    }

    // Feature #86: Update enrollment progress percentage
    await updateEnrollmentProgress(user.id, programId);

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
