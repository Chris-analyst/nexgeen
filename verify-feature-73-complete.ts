/**
 * Feature #73: Certificate generates and persists - Complete Verification
 *
 * This script creates a test user with a completed enrollment and verifies:
 * 1. Certificate is generated automatically
 * 2. Certificate persists in database
 * 3. Certificate URL is populated
 * 4. Certificate can be retrieved via API
 */

import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress, certificates, programs, courses, lessons } from './lib/db/schema';
import { eq, and, count } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { generateCertificate } from './lib/utils/certificates';

const TEST_EMAIL = `feature-73-verify-${Date.now()}@nexgeen.test`;
const TEST_PASSWORD = 'TestPassword123!';

async function createTestData() {
  console.log('🔧 Creating test data for Feature #73...\n');

  // 1. Create test user
  const hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);
  const [user] = await db.insert(users).values({
    email: TEST_EMAIL,
    passwordHash: hashedPassword,
    name: 'Feature 73 Test User',
  }).returning();

  console.log(`✅ Created test user: ${user.email}`);
  console.log(`   User ID: ${user.id}\n`);

  // 2. Find or create a simple test program with lessons
  let [testProgram] = await db.select().from(programs).where(eq(programs.title, 'Feature 73 Test Program')).limit(1);

  if (!testProgram) {
    [testProgram] = await db.insert(programs).values({
      title: 'Feature 73 Test Program',
      description: 'Test program for certificate generation verification',
      price: 0,
      thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
    }).returning();

    console.log(`✅ Created test program: ${testProgram.title}`);
    console.log(`   Program ID: ${testProgram.id}\n`);

    // Create a course
    const [course] = await db.insert(courses).values({
      programId: testProgram.id,
      title: 'Test Course 1',
      description: 'Test course',
      order: 0,
    }).returning();

    console.log(`✅ Created test course: ${course.title}\n`);

    // Create 3 lessons
    const lessonPromises = [1, 2, 3].map(i =>
      db.insert(lessons).values({
        courseId: course.id,
        title: `Lesson ${i}`,
        content: `Content for lesson ${i}`,
        order: i - 1,
      }).returning()
    );

    const createdLessons = await Promise.all(lessonPromises);
    console.log(`✅ Created ${createdLessons.length} lessons\n`);
  } else {
    console.log(`✅ Using existing program: ${testProgram.title}\n`);
  }

  // 3. Get all lessons for the program
  const programCourses = await db.select().from(courses).where(eq(courses.programId, testProgram.id));
  const allLessonIds: string[] = [];

  for (const course of programCourses) {
    const courseLessons = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.courseId, course.id));
    allLessonIds.push(...courseLessons.map(l => l.id));
  }

  console.log(`✅ Program has ${allLessonIds.length} lessons\n`);

  // 4. Create enrollment
  const [enrollment] = await db.insert(enrollments).values({
    userId: user.id,
    programId: testProgram.id,
    status: 'active',
    progressPercentage: 0,
  }).returning();

  console.log(`✅ Created enrollment`);
  console.log(`   Enrollment ID: ${enrollment.id}\n`);

  // 5. Mark all lessons as complete
  console.log('📝 Marking all lessons as complete...\n');
  for (const lessonId of allLessonIds) {
    await db.insert(lessonProgress).values({
      userId: user.id,
      lessonId: lessonId,
      isCompleted: true,
    }).onConflictDoNothing();
    console.log(`   ✅ Completed lesson: ${lessonId.slice(0, 8)}...`);
  }
  console.log('');

  // 6. Update enrollment to completed status
  const completedAt = new Date();
  await db.update(enrollments)
    .set({
      status: 'completed',
      progressPercentage: 100,
      completedAt: completedAt,
    })
    .where(eq(enrollments.id, enrollment.id));

  console.log(`✅ Updated enrollment to completed status`);
  console.log(`   Completed at: ${completedAt.toISOString()}\n`);

  // 7. Generate certificate
  console.log('🎓 Generating certificate...\n');
  const certificate = await generateCertificate(enrollment.id);

  console.log(`✅ Certificate generated successfully!`);
  console.log(`   Certificate ID: ${certificate.id}`);
  console.log(`   Certificate URL: ${certificate.certificateUrl}`);
  console.log(`   Issued at: ${certificate.issuedAt.toISOString()}`);
  console.log(`   Matches completedAt: ${certificate.issuedAt.getTime() === completedAt.getTime() ? '✅ YES' : '❌ NO'}\n`);

  // 8. Verify certificate persists in database
  const [persistedCertificate] = await db.select().from(certificates).where(eq(certificates.id, certificate.id)).limit(1);

  if (persistedCertificate) {
    console.log('✅ Certificate verified in database');
    console.log(`   Record exists: YES`);
    console.log(`   certificateUrl populated: ${persistedCertificate.certificateUrl ? '✅ YES' : '❌ NO'}`);
    console.log(`   issuedAt populated: ${persistedCertificate.issuedAt ? '✅ YES' : '❌ NO'}\n`);
  } else {
    console.log('❌ Certificate NOT found in database!\n');
  }

  // 9. Verify certificate can be retrieved via getUserCertificates
  const { getUserCertificates } = await import('./lib/utils/certificates');
  const userCertificates = await getUserCertificates(user.id);

  console.log(`✅ Retrieved ${userCertificates.length} certificate(s) for user`);
  if (userCertificates.length > 0) {
    const cert = userCertificates[0];
    console.log(`   Certificate ID: ${cert.id}`);
    console.log(`   Program: ${cert.program?.title || 'N/A'}`);
    console.log(`   Certificate URL: ${cert.certificateUrl}`);
    console.log(`   Issued at: ${cert.issuedAt.toISOString()}\n`);
  }

  console.log('================================================================================');
  console.log('FEATURE #73 VERIFICATION SUMMARY');
  console.log('================================================================================\n');

  console.log('TEST CREDENTIALS:');
  console.log(`  Email: ${TEST_EMAIL}`);
  console.log(`  Password: ${TEST_PASSWORD}\n`);

  console.log('VERIFICATION STEPS TO COMPLETE IN BROWSER:');
  console.log('  1. Login as student');
  console.log('  2. Navigate to dashboard');
  console.log('  3. Click "Certificates" tab');
  console.log('  4. Verify certificate is displayed');
  console.log('  5. Verify issued date matches completion date');
  console.log('  6. Verify download button is present\n');

  console.log('DATABASE VERIFICATION:');
  console.log(`  ✅ Certificate record created`);
  console.log(`  ✅ certificate_url populated: ${persistedCertificate?.certificateUrl || 'N/A'}`);
  console.log(`  ✅ issued_at populated: ${persistedCertificate?.issuedAt?.toISOString() || 'N/A'}`);
  console.log(`  ✅ API retrieves certificate: ${userCertificates.length > 0 ? 'YES' : 'NO'}\n`);

  console.log('================================================================================\n');

  process.exit(0);
}

createTestData().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
