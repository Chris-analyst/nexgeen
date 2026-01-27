import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress, certificates, programs, courses, lessons } from './lib/db/schema';
import { eq, and, count, sql } from 'drizzle-orm';

async function checkCertificateData() {
  console.log('Checking certificate data...\n');

  // Check users
  const [userCount] = await db.select({ count: count() }).from(users);
  console.log(`Total users: ${userCount.count}`);

  // Check enrollments
  const [enrollmentCount] = await db.select({ count: count() }).from(enrollments);
  console.log(`Total enrollments: ${enrollmentCount.count}`);

  // Check completed enrollments
  const [completedCount] = await db
    .select({ count: count() })
    .from(enrollments)
    .where(eq(enrollments.status, 'completed'));
  console.log(`Completed enrollments: ${completedCount.count}`);

  // Check certificates
  const [certCount] = await db.select({ count: count() }).from(certificates);
  console.log(`Total certificates: ${certCount.count}`);

  // Get details of completed enrollments
  const completedEnrollments = await db
    .select({
      enrollmentId: enrollments.id,
      userId: enrollments.userId,
      programId: enrollments.programId,
      progressPercentage: enrollments.progressPercentage,
      completedAt: enrollments.completedAt,
      userEmail: users.email,
      programTitle: programs.title,
    })
    .from(enrollments)
    .innerJoin(users, eq(enrollments.userId, users.id))
    .innerJoin(programs, eq(enrollments.programId, programs.id))
    .where(eq(enrollments.status, 'completed'));

  console.log(`\nCompleted enrollment details:`);
  for (const e of completedEnrollments) {
    console.log(`  - Enrollment ${e.enrollmentId.slice(0, 8)}...`);
    console.log(`    User: ${e.userEmail}`);
    console.log(`    Program: ${e.programTitle}`);
    console.log(`    Progress: ${e.progressPercentage}%`);
    console.log(`    Completed: ${e.completedAt}`);

    // Check if certificate exists
    const [cert] = await db
      .select()
      .from(certificates)
      .where(
        and(
          eq(certificates.userId, e.userId),
          eq(certificates.programId, e.programId)
        )
      )
      .limit(1);

    if (cert) {
      console.log(`    Certificate: ✅ YES (ID: ${cert.id.slice(0, 8)}..., URL: ${cert.certificateUrl}, Issued: ${cert.issuedAt})`);
    } else {
      console.log(`    Certificate: ❌ NO`);
    }
    console.log('');
  }

  // Check lesson progress
  const [progressCount] = await db.select({ count: count() }).from(lessonProgress);
  console.log(`Total lesson progress records: ${progressCount.count}`);

  // Check programs and lessons
  const [programCount] = await db.select({ count: count() }).from(programs);
  console.log(`Total programs: ${programCount.count}`);

  const [courseCount] = await db.select({ count: count() }).from(courses);
  console.log(`Total courses: ${courseCount.count}`);

  const [lessonCount] = await db.select({ count: count() }).from(lessons);
  console.log(`Total lessons: ${lessonCount.count}`);

  process.exit(0);
}

checkCertificateData().catch(console.error);
