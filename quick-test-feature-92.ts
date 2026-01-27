/**
 * Quick test for Feature #92 - Find existing enrollment and complete it
 */

import { db } from './lib/db/drizzle';
import { enrollments, users, lessonProgress, lessons, courses, certificates, programs } from './lib/db/schema';
import { eq, and, count } from 'drizzle-orm';

async function main() {
  console.log('\n=== Finding test data for Feature #92 ===\n');

  // Find an enrollment that's not yet completed
  const [incompleteEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.status, 'active'))
    .limit(1);

  if (!incompleteEnrollment) {
    console.log('❌ No active enrollments found. Creating one...');

    // Get a user and program
    const [user] = await db.select().from(users).limit(1);
    const [program] = await db.select().from(programs).limit(1);

    if (!user || !program) {
      console.log('❌ No users or programs found in database');
      return;
    }

    const [newEnrollment] = await db
      .insert(enrollments)
      .values({
        userId: user.id,
        programId: program.id,
        status: 'active',
        progressPercentage: 0,
      })
      .returning();

    console.log(`✅ Created enrollment: ${newEnrollment.id}`);
    console.log(`   User: ${user.email}`);
    console.log(`   Program: ${program.title}`);

    // Create some lessons if needed
    const [course] = await db
      .insert(courses)
      .values({
        programId: program.id,
        title: 'Quick Test Course',
        description: 'For testing',
        orderIndex: 0,
      })
      .returning();

    for (let i = 1; i <= 2; i++) {
      await db
        .insert(lessons)
        .values({
          courseId: course.id,
          title: `Test Lesson ${i}`,
          content: `Content ${i}`,
          durationMinutes: 10,
          orderIndex: i - 1,
          isPublished: true,
        });
    }

    console.log('✅ Created 2 test lessons');
    var enrollment = newEnrollment;
  } else {
    var enrollment = incompleteEnrollment;
    console.log(`✅ Found active enrollment: ${enrollment.id}`);
  }

  // Get program details
  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.id, enrollment.programId))
    .limit(1);

  // Get user details
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, enrollment.userId))
    .limit(1);

  console.log(`   User: ${user?.email}`);
  console.log(`   Program: ${program?.title}`);
  console.log(`   Current Progress: ${enrollment.progressPercentage}%`);

  // Get all lessons for this program
  const programCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.programId, enrollment.programId));

  let allLessons: string[] = [];
  for (const course of programCourses) {
    const courseLessons = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.courseId, course.id));

    allLessons.push(...courseLessons.map(l => l.id));
  }

  console.log(`   Total Lessons: ${allLessons.length}`);

  if (allLessons.length === 0) {
    console.log('\n⚠️  No lessons found. Need to create lessons first.');
    return;
  }

  // Check which lessons are completed
  const completedLessons = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, enrollment.userId),
        eq(lessonProgress.isCompleted, true)
      )
    );

  const completedLessonIds = new Set(completedLessons.map(l => l.lessonId));
  const incompleteLessons = allLessons.filter(id => !completedLessonIds.has(id));

  console.log(`   Completed: ${completedLessonIds.size}`);
  console.log(`   Remaining: ${incompleteLessons.length}`);

  // Mark remaining lessons as complete
  if (incompleteLessons.length > 0) {
    console.log('\n=== Marking remaining lessons as complete ===\n');

    const now = new Date();
    for (const lessonId of incompleteLessons) {
      await db
        .insert(lessonProgress)
        .values({
          userId: enrollment.userId,
          lessonId,
          isCompleted: true,
          completedAt: now,
        })
        .onConflictDoNothing();

      console.log(`✅ Completed lesson: ${lessonId.slice(0, 8)}...`);
    }

    // Now update enrollment and trigger certificate
    const { checkAndGenerateCertificate } = await import('./lib/utils/certificates');

    await db
      .update(enrollments)
      .set({
        status: 'completed',
        progressPercentage: 100,
        completedAt: now,
      })
      .where(eq(enrollments.id, enrollment.id));

    console.log('\n✅ Enrollment marked as completed (100%)');

    const certificate = await checkAndGenerateCertificate(enrollment.id);

    if (certificate) {
      console.log(`\n✅ CERTIFICATE GENERATED: ${certificate.id}`);
      console.log(`   Issued At: ${certificate.issuedAt}`);
      console.log(`   URL: ${certificate.certificateUrl}`);
    } else {
      console.log('\n❌ Certificate generation failed');
    }
  } else {
    console.log('\n⚠️  All lessons already completed');

    // Check if certificate exists
    const [certificate] = await db
      .select()
      .from(certificates)
      .where(
        and(
          eq(certificates.userId, enrollment.userId),
          eq(certificates.programId, enrollment.programId)
        )
      )
      .limit(1);

    if (certificate) {
      console.log(`\n✅ Certificate exists: ${certificate.id}`);
    } else {
      console.log('\n❌ Certificate missing - triggering generation now');

      const { checkAndGenerateCertificate } = await import('./lib/utils/certificates');
      const certificate = await checkAndGenerateCertificate(enrollment.id);

      if (certificate) {
        console.log(`✅ CERTIFICATE GENERATED: ${certificate.id}`);
      }
    }
  }

  // Final verification
  const [finalEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollment.id))
    .limit(1);

  const [finalCertificate] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, enrollment.userId),
        eq(certificates.programId, enrollment.programId)
      )
    )
    .limit(1);

  console.log('\n=== Final State ===\n');
  console.log(`Enrollment Status: ${finalEnrollment?.status}`);
  console.log(`Enrollment Progress: ${finalEnrollment?.progressPercentage}%`);
  console.log(`Enrollment Completed At: ${finalEnrollment?.completedAt || 'N/A'}`);
  console.log(`Certificate Exists: ${!!finalCertificate}`);
  if (finalCertificate) {
    console.log(`Certificate Issued At: ${finalCertificate.issuedAt}`);
    console.log(`Match: ${finalEnrollment?.completedAt === finalCertificate.issuedAt ? '✅' : '❌'}`);
  }

  console.log('\n=== Manual Verification Instructions ===\n');
  console.log(`1. Go to: http://localhost:3000/sign-in`);
  console.log(`2. Login with: ${user?.email}`);
  console.log(`3. Go to: http://localhost:3000/dashboard`);
  console.log(`4. Click "Certificates" tab`);
  console.log(`5. Verify certificate is listed`);
  console.log(`6. Click "Download Certificate"`);
  console.log(`7. Verify PDF/HTML certificate displays correctly`);
  console.log('');
}

main().catch(console.error);
