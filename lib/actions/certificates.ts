'use server';

import { z } from 'zod';
import { eq, and, count } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { lessons, enrollments, lessonProgress, courses } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { validatedActionWithUser } from '@/lib/auth/middleware';
import { checkAndGenerateCertificate } from '@/lib/utils/certificates';
import { activityLogs, type NewActivityLog } from '@/lib/db/schema';

/**
 * Server action to update enrollment progress and check for certificate eligibility.
 *
 * This should be called whenever a lesson is marked as complete. It will:
 * 1. Recalculate enrollment progress percentage
 * 2. Update enrollment status to 'completed' if all lessons are done
 * 3. Generate certificate with issuedAt = completedAt (Feature #231)
 */

const updateProgressSchema = z.object({
  enrollmentId: z.string().uuid('Invalid enrollment ID')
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
    entityType: entityType || 'enrollment',
    entityId: entityId || userId,
    metadata: metadata || {},
  };
  await db.insert(activityLogs).values(newActivity);
}

export const updateEnrollmentProgress = validatedActionWithUser(
  updateProgressSchema,
  async (data, _, user) => {
    const { enrollmentId } = data;

    // Verify enrollment belongs to user
    const [enrollment] = await db
      .select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.id, enrollmentId),
          eq(enrollments.userId, user.id)
        )
      )
      .limit(1);

    if (!enrollment) {
      return {
        error: 'Enrollment not found.'
      };
    }

    // Get all courses for this program
    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, enrollment.programId));

    // Get all lesson IDs for this program
    const allLessonIds: string[] = [];
    for (const course of programCourses) {
      const courseLessons = await db
        .select({ id: lessons.id })
        .from(lessons)
        .where(eq(lessons.courseId, course.id));

      allLessonIds.push(...courseLessons.map(l => l.id));
    }

    const totalLessons = allLessonIds.length;
    if (totalLessons === 0) {
      return {
        error: 'No lessons found for this program.'
      };
    }

    // Count completed lessons for this user
    const [completedCount] = await db
      .select({ count: count() })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, user.id),
          eq(lessonProgress.isCompleted, true)
        )
      );

    // Filter to only count lessons in this program
    const completedInProgram = await db
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, user.id),
          eq(lessonProgress.isCompleted, true)
        )
      );

    const completedLessonIds = completedInProgram.map(p => p.lessonId);
    const completedCountInProgram = allLessonIds.filter(id =>
      completedLessonIds.includes(id)
    ).length;

    // Calculate progress percentage
    const progressPercentage = Math.round(
      (completedCountInProgram / totalLessons) * 100
    );

    // Update enrollment progress
    const updateData: any = {
      progressPercentage,
    };

    // Check if program is completed
    const isCompleted = completedCountInProgram === totalLessons;
    let certificateGenerated = false;

    if (isCompleted && enrollment.status !== 'completed') {
      // Mark enrollment as completed
      const completedAt = new Date();
      updateData.status = 'completed';
      updateData.completedAt = completedAt;

      await logActivity(user.id, 'PROGRAM_COMPLETED', 'enrollment', enrollmentId, {
        programId: enrollment.programId,
        progressPercentage: 100,
        completedAt: completedAt.toISOString(),
      });

      // Generate certificate with issuedAt = completedAt (Feature #231)
      try {
        await checkAndGenerateCertificate(enrollmentId);
        certificateGenerated = true;

        await logActivity(user.id, 'CERTIFICATE_GENERATED', 'certificate', enrollmentId, {
          programId: enrollment.programId,
          issuedAt: completedAt.toISOString(), // This matches enrollment.completedAt
        });
      } catch (error: any) {
        console.error('Failed to generate certificate:', error);
        // Don't fail the progress update if certificate generation fails
      }
    }

    // Apply the update
    await db
      .update(enrollments)
      .set(updateData)
      .where(eq(enrollments.id, enrollmentId));

    return {
      success: 'Progress updated.',
      progressPercentage,
      isCompleted,
      certificateGenerated,
    };
  }
);

/**
 * Get certificates for the current user
 */
export async function getUserCertificates() {
  const user = await getUser();
  if (!user) {
    return [];
  }

  const { getUserCertificates } = await import('@/lib/utils/certificates');
  return getUserCertificates(user.id);
}
