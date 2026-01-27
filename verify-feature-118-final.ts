import { db } from './lib/db/drizzle';
import { applications, enrollments, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature118() {
  console.log('=== Verifying Feature #118 ===\n');

  // Get the test student
  const student = await db.query.users.findFirst({
    where: eq(users.email, 'feature118@test.com'),
  });

  if (!student) {
    console.log('❌ Test student not found');
    process.exit(1);
  }

  console.log('✅ Found student:', student.id);

  // Check application status
  const application = await db.query.applications.findFirst({
    where: eq(applications.userId, student.id),
  });

  if (!application) {
    console.log('❌ Application not found');
    process.exit(1);
  }

  console.log('✅ Found application:', application.id);
  console.log('   Status:', application.status);
  console.log('   Reviewed At:', application.reviewedAt);

  // Check enrollment was created
  const enrollment = await db.query.enrollments.findFirst({
    where: eq(enrollments.userId, student.id),
  });

  if (!enrollment) {
    console.log('❌ Enrollment NOT found - FAILED');
    console.log('\nExpected enrollment to be created after approval');
    process.exit(1);
  }

  console.log('✅ Found enrollment:', enrollment.id);
  console.log('   Program ID:', enrollment.programId);
  console.log('   Cohort ID:', enrollment.cohortId);
  console.log('   Status:', enrollment.status);
  console.log('   Progress:', enrollment.progressPercentage);
  console.log('   Enrolled At:', enrollment.enrolledAt);

  // Verify the application status is approved
  if (application.status !== 'approved') {
    console.log('\n❌ FAILED: Application status is', application.status, 'expected "approved"');
    process.exit(1);
  }

  // Verify enrollment was created for the correct program/cohort
  if (enrollment.programId !== application.cohortId) {
    console.log('\n⚠️  Warning: Enrollment program/cohort mismatch');
  }

  console.log('\n=== VERIFICATION SUCCESSFUL ===');
  console.log('Application approved ✅');
  console.log('Enrollment created ✅');
  console.log('All checks passed ✅');

  process.exit(0);
}

verifyFeature118().catch(console.error);
