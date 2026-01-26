import { db } from './lib/db/drizzle';
import { programs, certificates } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCertificate() {
  // Find the test program
  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'FEATURE_165_TEST_PROGRAM_UI'))
    .limit(1);

  if (!program) {
    console.log('ERROR: Test program not found');
    process.exit(1);
  }

  console.log('Program found:', program.id);
  console.log('Title:', program.title);

  // Find certificate for this program
  const [cert] = await db
    .select()
    .from(certificates)
    .where(eq(certificates.programId, program.id))
    .limit(1);

  if (cert) {
    console.log('\n✓ Certificate exists BEFORE deletion:');
    console.log('  ID:', cert.id);
    console.log('  User ID:', cert.userId);
    console.log('  Program ID:', cert.programId);
    console.log('  Certificate URL:', cert.certificateUrl);
  } else {
    console.log('\n✗ No certificate found');
  }
}

checkCertificate()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
