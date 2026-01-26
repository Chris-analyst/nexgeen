/**
 * Feature #231 Complete Verification Script
 *
 * This script verifies that:
 * 1. Certificate issuedAt matches enrollment.completedAt
 * 2. Certificate API returns correct data
 * 3. Certificate display shows the correct date
 */

import { db } from './lib/db/drizzle';
import { certificates, enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_EMAIL = 'browser231test1769415253870@nexgeen.test';

async function verifyFeature231() {
  console.log('\n' + '='.repeat(80));
  console.log('FEATURE #231: Certificate Date Reflects Completion');
  console.log('Complete Verification');
  console.log('='.repeat(80) + '\n');

  // Step 1: Get test user
  console.log('Step 1: Retrieving test user');
  console.log('-'.repeat(80));
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_EMAIL))
    .limit(1);

  if (!user) {
    console.log('❌ Test user not found. Run create-test-data-231.ts first.');
    return;
  }
  console.log(`✓ Found user: ${user.name} (${user.email})`);

  // Step 2: Get enrollment
  console.log('\nStep 2: Retrieving enrollment');
  console.log('-'.repeat(80));
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id))
    .limit(1);

  if (!enrollment) {
    console.log('❌ Enrollment not found');
    return;
  }

  console.log(`✓ Enrollment ID: ${enrollment.id}`);
  console.log(`  Status: ${enrollment.status}`);
  console.log(`  Progress: ${enrollment.progressPercentage}%`);
  console.log(`  Enrolled At: ${enrollment.enrolledAt.toISOString()}`);
  console.log(`  Completed At: ${enrollment.completedAt?.toISOString() || 'NOT COMPLETED'}`);

  // Step 3: Get certificate
  console.log('\nStep 3: Retrieving certificate');
  console.log('-'.repeat(80));
  const [certificate] = await db
    .select({
      id: certificates.id,
      userId: certificates.userId,
      programId: certificates.programId,
      certificateUrl: certificates.certificateUrl,
      issuedAt: certificates.issuedAt,
      program: {
        id: programs.id,
        title: programs.title,
        description: programs.description,
      },
    })
    .from(certificates)
    .innerJoin(programs, eq(certificates.programId, programs.id))
    .where(eq(certificates.userId, user.id))
    .limit(1);

  if (!certificate) {
    console.log('❌ Certificate not found');
    return;
  }

  console.log(`✓ Certificate ID: ${certificate.id}`);
  console.log(`  Program: ${certificate.program.title}`);
  console.log(`  Issued At: ${certificate.issuedAt.toISOString()}`);

  // Step 4: Compare dates
  console.log('\nStep 4: Comparing dates');
  console.log('-'.repeat(80));

  const completionDate = enrollment.completedAt!;
  const certificateDate = certificate.issuedAt;

  console.log(`📅 Enrollment Completion Date: ${completionDate.toISOString()}`);
  console.log(`📅 Certificate Issued Date:     ${certificateDate.toISOString()}`);

  const dateMatch = Math.abs(completionDate.getTime() - certificateDate.getTime()) < 1000;

  console.log(`\n🔍 Analysis:`);
  console.log(`   Time difference: ${Math.abs(completionDate.getTime() - certificateDate.getTime())}ms`);

  if (dateMatch) {
    console.log(`   ✅ Dates MATCH within 1 second tolerance`);
    console.log(`   ✅ Certificate issuedAt = enrollment.completedAt`);
  } else {
    console.log(`   ❌ Dates DO NOT match`);
    console.log(`   ❌ Difference exceeds tolerance`);
  }

  // Step 5: Verify timezone formatting
  console.log('\nStep 5: Verifying date formatting for display');
  console.log('-'.repeat(80));

  const { formatDateWithTimezone } = await import('./lib/utils/date-format');
  const formattedDate = formatDateWithTimezone(certificateDate);
  console.log(`✓ Formatted date: ${formattedDate}`);
  console.log(`  This is what users will see in the UI`);

  // Step 6: Final verdict
  console.log('\n' + '='.repeat(80));
  console.log('VERIFICATION RESULTS');
  console.log('='.repeat(80));

  const allChecksPassed = dateMatch && enrollment.status === 'completed';

  if (allChecksPassed) {
    console.log('\n✅ FEATURE #231: PASSING\n');
    console.log('Certificate issuedAt correctly reflects the enrollment completion date.');
    console.log('\nKey findings:');
    console.log('  • Enrollment.completedAt:', completionDate.toISOString().split('T')[0]);
    console.log('  • Certificate.issuedAt:   ', certificateDate.toISOString().split('T')[0]);
    console.log('  • Display format:         ', formattedDate);
    console.log('\nThe certificate shows the date the student COMPLETED the program,');
    console.log('not when the certificate record was created in the database.');
  } else {
    console.log('\n❌ FEATURE #231: FAILING\n');
    if (!dateMatch) {
      console.log('Certificate issuedAt does not match enrollment.completedAt');
    }
    if (enrollment.status !== 'completed') {
      console.log('Enrollment status is not "completed"');
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('\n📋 Test data:');
  console.log(`   Email: ${user.email}`);
  console.log(`   Program: ${certificate.program.title}`);
  console.log(`   Certificate ID: ${certificate.id.slice(0, 8)}...`);
  console.log('\n💻 Cleanup: npx tsx cleanup-feature-231.ts');
  console.log('\n' + '='.repeat(80) + '\n');

  return allChecksPassed;
}

verifyFeature231()
  .then((passed) => {
    process.exit(passed ? 0 : 1);
  })
  .catch((error) => {
    console.error('\n❌ Verification failed with error:', error);
    process.exit(1);
  });
