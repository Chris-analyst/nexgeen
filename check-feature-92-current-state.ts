import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress, lessons, courses, certificates, programs } from './lib/db/schema';
import { eq, and, count, sql } from 'drizzle-orm';

async function checkCurrentState() {
  console.log('\n=== Feature #92: Complete certificate generation flow ===\n');
  console.log('Checking current state of the system...\n');

  // 1. Check if there are any test users with enrollments
  const [enrollmentCount] = await db
    .select({ count: count() })
    .from(enrollments);

  console.log(`Total enrollments: ${enrollmentCount.count}`);

  // 2. Find a student with an enrollment
  const [studentEnrollment] = await db
    .select()
    .from(enrollments)
    .limit(1);

  if (!studentEnrollment) {
    console.log('\n❌ No enrollments found. Need to create test data first.');
    return;
  }

  console.log(`\n✓ Found enrollment: ${studentEnrollment.id}`);
  console.log(`  User ID: ${studentEnrollment.userId}`);
  console.log(`  Program ID: ${studentEnrollment.programId}`);
  console.log(`  Status: ${studentEnrollment.status}`);
  console.log(`  Progress: ${studentEnrollment.progressPercentage}%`);
  console.log(`  Completed At: ${studentEnrollment.completedAt || 'N/A'}`);

  // 3. Get program details
  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.id, studentEnrollment.programId))
    .limit(1);

  if (program) {
    console.log(`\n✓ Program: ${program.title}`);
  }

  // 4. Get courses and lessons for this program
  const programCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.programId, studentEnrollment.programId));

  console.log(`\n✓ Courses in program: ${programCourses.length}`);

  let allLessons: string[] = [];
  for (const course of programCourses) {
    const courseLessons = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.courseId, course.id));

    allLessons.push(...courseLessons.map(l => l.id));
    console.log(`  - ${course.title}: ${courseLessons.length} lessons`);
  }

  console.log(`\n✓ Total lessons in program: ${allLessons.length}`);

  // 5. Check completed lessons for this user
  const completedLessons = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, studentEnrollment.userId),
        eq(lessonProgress.isCompleted, true)
      )
    );

  const completedInProgram = allLessons.filter(id =>
    completedLessons.map(l => l.lessonId).includes(id)
  );

  console.log(`\n✓ Completed lessons in program: ${completedInProgram.length}/${allLessons.length}`);

  // 6. Check if certificate exists
  const [existingCertificate] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, studentEnrollment.userId),
        eq(certificates.programId, studentEnrollment.programId)
      )
    )
    .limit(1);

  if (existingCertificate) {
    console.log(`\n✓ Certificate EXISTS: ${existingCertificate.id}`);
    console.log(`  Issued At: ${existingCertificate.issuedAt}`);
  } else {
    console.log(`\n❌ Certificate does NOT exist for this enrollment`);
  }

  // 7. Analysis
  console.log('\n=== ANALYSIS ===\n');

  const isCompleted = completedInProgram.length === allLessons.length && allLessons.length > 0;
  const progressCalc = allLessons.length > 0
    ? Math.round((completedInProgram.length / allLessons.length) * 100)
    : 0;

  console.log(`Should be completed (all lessons done): ${isCompleted}`);
  console.log(`Actual progress in DB: ${studentEnrollment.progressPercentage}%`);
  console.log(`Calculated progress: ${progressCalc}%`);
  console.log(`Enrollment status: ${studentEnrollment.status}`);
  console.log(`Certificate exists: ${!!existingCertificate}`);

  console.log('\n=== EXPECTED FLOW ===\n');
  console.log('1. User completes last lesson → markLessonComplete called');
  console.log('2. Lesson completion updates enrollment progress');
  console.log('3. When progress reaches 100%:');
  console.log('   - enrollment.status set to "completed"');
  console.log('   - enrollment.completedAt set to current timestamp');
  console.log('   - Certificate generated automatically');
  console.log('4. Certificate visible in dashboard → Certificates tab');

  console.log('\n=== CURRENT IMPLEMENTATION CHECK ===\n');

  // Check if markLessonComplete calls certificate generation
  console.log('Checking lib/actions/lessons.ts...');
  const fs = await import('fs');
  const lessonsAction = fs.readFileSync('./lib/actions/lessons.ts', 'utf-8');

  if (lessonsAction.includes('checkAndGenerateCertificate')) {
    console.log('✓ markLessonComplete MIGHT call certificate generation');
  } else {
    console.log('❌ markLessonComplete does NOT call certificate generation');
    console.log('   This is the BUG - certificates not auto-generated!');
  }

  console.log('\n');
}

checkCurrentState().catch(console.error);
