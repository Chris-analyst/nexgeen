import { db } from './lib/db/drizzle';
import { enrollments, certificates, programs } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const TEST_USER_ID = '925a8654-bf33-480b-b72c-d8366103ee3c';
const PROGRAM_ID = 'c0a328c2-c77e-478d-8962-154cee846d01';

async function triggerCertificateGeneration() {
  console.log('Triggering certificate generation...\n');

  // Get the enrollment
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, TEST_USER_ID),
        eq(enrollments.programId, PROGRAM_ID)
      )
    )
    .limit(1);

  if (!enrollment) {
    console.log('ERROR: Enrollment not found');
    process.exit(1);
  }

  console.log('Enrollment found:');
  console.log('  ID: ' + enrollment.id);
  console.log('  Status: ' + enrollment.status);
  console.log('  Progress: ' + enrollment.progressPercentage + '%');

  // Call the server action to update progress and generate certificate
  const { updateEnrollmentProgress } = await import('./lib/actions/certificates');
  const result = await updateEnrollmentProgress(enrollment.id);

  console.log('\nProgress update result:');
  console.log('  Success: ' + result.success);
  console.log('  Progress: ' + result.progressPercentage + '%');
  console.log('  Is Completed: ' + result.isCompleted);
  console.log('  Certificate Generated: ' + result.certificateGenerated);

  // Check if certificate was created in database
  const [cert] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, TEST_USER_ID),
        eq(certificates.programId, PROGRAM_ID)
      )
    )
    .limit(1);

  if (cert) {
    console.log('\n✅ Certificate created in database:');
    console.log('  ID: ' + cert.id);
    console.log('  URL: ' + cert.certificateUrl);
    console.log('  Issued At: ' + cert.issuedAt);

    // Get program details
    const [program] = await db
      .select()
      .from(programs)
      .eq(programs.id, PROGRAM_ID)
      .limit(1);

    console.log('  Program: ' + (program?.title || 'Unknown'));
  } else {
    console.log('\n❌ Certificate NOT created in database');
  }

  process.exit(0);
}

triggerCertificateGeneration().catch(console.error);
