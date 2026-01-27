import { db } from './lib/db/drizzle';
import { certificates, users, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyCertificateDate() {
  console.log('=== Verifying Feature #231: Certificate Date Reflects Completion ===\n');

  // Get the test user
  const [user] = await db.select().from(users).where(eq(users.email, 'test-cert-231@nexgeen.test'));

  if (!user) {
    console.log('❌ Test user not found');
    return;
  }

  console.log(`✅ Found user: ${user.email}`);

  // Get certificate
  const [cert] = await db.select().from(certificates).where(eq(certificates.userId, user.id));

  if (!cert) {
    console.log('❌ Certificate not found');
    return;
  }

  console.log(`\n📜 Certificate Details:`);
  console.log(`   ID: ${cert.id}`);
  console.log(`   Program ID: ${cert.programId}`);
  console.log(`   Issued At: ${cert.issuedAt.toISOString()}`);
  console.log(`   Certificate URL: ${cert.certificateUrl}`);

  // Get enrollment
  const [enrollment] = await db.select().from(enrollments).where(eq(enrollments.userId, user.id));

  if (enrollment) {
    console.log(`\n📚 Enrollment Details:`);
    console.log(`   ID: ${enrollment.id}`);
    console.log(`   Program ID: ${enrollment.programId}`);
    console.log(`   Status: ${enrollment.status}`);
    console.log(`   Completed At: ${enrollment.completedAt?.toISOString() || 'N/A'}`);
    console.log(`   Progress: ${enrollment.progressPercentage || 0}%`);

    // Verify the dates match
    if (enrollment.completedAt && cert.issuedAt) {
      const timeDiff = Math.abs(cert.issuedAt.getTime() - enrollment.completedAt.getTime());
      const datesMatch = timeDiff < 1000; // Less than 1 second difference

      console.log(`\n🔍 Verification:`);
      console.log(`   Certificate issuedAt: ${cert.issuedAt.toISOString()}`);
      console.log(`   Enrollment completedAt: ${enrollment.completedAt.toISOString()}`);
      console.log(`   Time difference: ${timeDiff}ms`);

      if (datesMatch) {
        console.log(`\n✅ PASS: Certificate issuedAt matches enrollment completedAt`);
      } else {
        console.log(`\n❌ FAIL: Certificate issuedAt does NOT match enrollment completedAt`);
      }
    } else {
      console.log(`\n⚠️  WARNING: Missing completedAt or issuedAt timestamp`);
    }
  }

  // Verify the specific test date we set
  const expectedDate = new Date('2025-01-15T10:30:00Z');
  const actualDate = cert.issuedAt;
  const matchesExpected = Math.abs(actualDate.getTime() - expectedDate.getTime()) < 1000;

  console.log(`\n📅 Expected vs Actual:`);
  console.log(`   Expected: ${expectedDate.toISOString()}`);
  console.log(`   Actual: ${actualDate.toISOString()}`);

  if (matchesExpected) {
    console.log(`\n✅ PASS: Certificate date matches expected completion date`);
  } else {
    console.log(`\n❌ FAIL: Certificate date does NOT match expected completion date`);
  }

  console.log('\n=== Feature #231 Verification Complete ===\n');
}

verifyCertificateDate()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
