/**
 * Check if certificate exists for test program
 */

import { db } from './lib/db/drizzle';
import { certificates, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCertificate() {
  const programId = '820302ef-0601-474d-aa0b-50251b7783bc';
  const certificateId = '70d9d68d-2aa9-4797-97ac-8aef27081dd2';

  console.log('=== Checking Certificate Before Deletion ===\n');

  // Check program
  const program = await db.select().from(programs).where(eq(programs.id, programId));
  console.log(`Program exists: ${program.length > 0 ? 'YES' : 'NO'}`);
  if (program.length > 0) {
    console.log(`  Title: ${program[0].title}`);
  }

  // Check certificate
  const certificate = await db.select().from(certificates).where(eq(certificates.id, certificateId));
  console.log(`\nCertificate exists: ${certificate.length > 0 ? 'YES' : 'NO'}`);
  if (certificate.length > 0) {
    console.log(`  ID: ${certificate[0].id}`);
    console.log(`  User ID: ${certificate[0].userId}`);
    console.log(`  Program ID: ${certificate[0].programId}`);
    console.log(`  Certificate URL: ${certificate[0].certificateUrl}`);
    console.log(`  Issued At: ${certificate[0].issuedAt}`);
  }

  // Count all certificates
  const allCertificates = await db.select().from(certificates);
  console.log(`\nTotal certificates in database: ${allCertificates.length}`);
}

checkCertificate().catch(console.error);
