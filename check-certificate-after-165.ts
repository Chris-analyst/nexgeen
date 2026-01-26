/**
 * Check if certificate was cascade deleted after program deletion
 */

import { db } from './lib/db/drizzle';
import { certificates, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCertificateAfterDeletion() {
  const programId = '820302ef-0601-474d-aa0b-50251b7783bc';
  const certificateId = '70d9d68d-2aa9-4797-97ac-8aef27081dd2';

  console.log('=== Checking Certificate After Program Deletion ===\n');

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
    console.log(`  ⚠️  CERTIFICATE STILL EXISTS!`);
    console.log(`  ID: ${certificate[0].id}`);
    console.log(`  User ID: ${certificate[0].userId}`);
    console.log(`  Program ID: ${certificate[0].programId}`);
    console.log(`  Certificate URL: ${certificate[0].certificateUrl}`);
  } else {
    console.log(`  ✅ CERTIFICATE WAS CASCADE DELETED`);
  }

  // Count all certificates
  const allCertificates = await db.select().from(certificates);
  console.log(`\nTotal certificates in database: ${allCertificates.length}`);
  console.log(`Expected: 0 (certificate should be deleted)\n`);

  console.log('=== VERIFICATION RESULT ===');
  if (program.length === 0 && certificate.length === 0) {
    console.log('✅ PASS: Program deleted and certificate cascade deleted');
  } else if (program.length === 0 && certificate.length > 0) {
    console.log('❌ FAIL: Program deleted but certificate still exists');
    console.log('   Cascade deletion is NOT working!');
  } else {
    console.log('⚠️  Program still exists - deletion may have failed');
  }
}

checkCertificateAfterDeletion().catch(console.error);
