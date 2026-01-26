import { db } from './lib/db/drizzle';
import { programs, certificates, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAfterDeletion() {
  console.log('=== Checking after program deletion ===\n');

  // Check if program still exists
  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'FEATURE_165_TEST_PROGRAM_UI'))
    .limit(1);

  if (program) {
    console.log('✗ Program still exists - deletion failed');
    console.log('  ID:', program.id);
  } else {
    console.log('✓ Program successfully deleted');
  }

  // Check if certificate still exists
  const [cert] = await db
    .select()
    .from(certificates)
    .where(eq(certificates.certificateUrl, 'https://example.com/certificates/test-cert-165-ui.pdf'))
    .limit(1);

  if (cert) {
    console.log('\n✗ Certificate still exists - CASCADE FAILED');
    console.log('  ID:', cert.id);
    console.log('  Program ID:', cert.programId);
  } else {
    console.log('\n✓ Certificate successfully deleted via CASCADE');
  }

  // Clean up test user
  const [testUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'cert165-ui@example.com'))
    .limit(1);

  if (testUser) {
    console.log('\nCleaning up test user...');
    await db.delete(users).where(eq(users.id, testUser.id));
    console.log('✓ Test user deleted');
  }

  console.log('\n=== Test Complete ===');
}

checkAfterDeletion()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
