import { db } from './lib/db/drizzle';
import { enrollments, certificates, programs } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const TEST_USER_ID = '925a8654-bf33-480b-b72c-d8366103ee3c';
const PROGRAM_ID = 'c0a328c2-c77e-478d-8962-154cee846d01';

async function manualCertificateCreation() {
  console.log('Manually creating certificate...\n');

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

  const completedAt = new Date();

  // Update enrollment to completed
  await db
    .update(enrollments)
    .set({
      status: 'completed',
      progressPercentage: 100,
      completedAt: completedAt,
    })
    .where(eq(enrollments.id, enrollment.id));

  console.log('Enrollment updated to completed');

  // Check if certificate already exists
  const [existingCert] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, TEST_USER_ID),
        eq(certificates.programId, PROGRAM_ID)
      )
    )
    .limit(1);

  if (existingCert) {
    console.log('\nCertificate already exists:');
    console.log('  ID: ' + existingCert.id);
    console.log('  URL: ' + existingCert.certificateUrl);
    console.log('  Issued At: ' + existingCert.issuedAt);
    process.exit(0);
  }

  // Create certificate manually
  const certificateUrl = '/certificates/' + TEST_USER_ID + '/' + PROGRAM_ID + '.pdf';

  const [cert] = await db
    .insert(certificates)
    .values({
      userId: TEST_USER_ID,
      programId: PROGRAM_ID,
      certificateUrl: certificateUrl,
      issuedAt: completedAt, // Use the same time as enrollment.completedAt
    })
    .returning();

  console.log('\n✅ Certificate created:');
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

  process.exit(0);
}

manualCertificateCreation().catch(console.error);
