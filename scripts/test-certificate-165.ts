import { db } from './lib/db/drizzle';
import { users, programs, enrollments, certificates } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testCertificateCascade() {
  console.log('=== Testing Certificate Cascade on Program Delete ===\n');

  // Step 1: Create a test user
  console.log('Step 1: Creating test user...');
  const [testUser] = await db.insert(users)
    .values({
      name: 'CERTIFICATE_165_TEST_USER',
      email: 'cert165-test@example.com',
      passwordHash: 'test-hash',
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log(`✓ Created user: ${testUser.id} - ${testUser.name}`);

  // Step 2: Create a test program
  console.log('\nStep 2: Creating test program...');
  const [testProgram] = await db.insert(programs)
    .values({
      title: 'FEATURE_165_TEST_PROGRAM',
      description: 'Test program for certificate cascade deletion',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: true,
      isFeatured: false,
    })
    .returning();

  console.log(`✓ Created program: ${testProgram.id} - ${testProgram.title}`);

  // Step 3: Create enrollment
  console.log('\nStep 3: Creating enrollment...');
  const [enrollment] = await db.insert(enrollments)
    .values({
      userId: testUser.id,
      programId: testProgram.id,
      status: 'completed',
      enrollmentDate: new Date(),
      completionDate: new Date(),
    })
    .returning();

  console.log(`✓ Created enrollment: ${enrollment.id}`);

  // Step 4: Create certificate
  console.log('\nStep 4: Creating certificate...');
  const [certificate] = await db.insert(certificates)
    .values({
      userId: testUser.id,
      programId: testProgram.id,
      certificateUrl: 'https://example.com/certificates/test-cert-165.pdf',
      issuedAt: new Date(),
    })
    .returning();

  console.log(`✓ Created certificate: ${certificate.id}`);

  // Step 5: Verify certificate exists
  console.log('\nStep 5: Verifying certificate exists before deletion...');
  const [certBeforeDelete] = await db
    .select()
    .from(certificates)
    .where(eq(certificates.id, certificate.id))
    .limit(1);

  if (certBeforeDelete) {
    console.log(`✓ Certificate exists: ${certBeforeDelete.id}`);
  } else {
    console.log('✗ Certificate NOT found - ERROR!');
    return;
  }

  // Step 6: Delete the program
  console.log('\nStep 6: Deleting program...');
  await db.delete(programs).where(eq(programs.id, testProgram.id));
  console.log(`✓ Deleted program: ${testProgram.id}`);

  // Step 7: Verify certificate is cascaded (deleted)
  console.log('\nStep 7: Verifying certificate is deleted via cascade...');
  const [certAfterDelete] = await db
    .select()
    .from(certificates)
    .where(eq(certificates.id, certificate.id))
    .limit(1);

  if (!certAfterDelete) {
    console.log('✓ Certificate successfully deleted via CASCADE');
    console.log('\n=== TEST PASSED: Certificate cascade works correctly ===');
    console.log('\nCleanup: Removing test user...');
    await db.delete(users).where(eq(users.id, testUser.id));
    console.log('✓ Cleanup complete');
  } else {
    console.log('✗ Certificate still exists - CASCADE FAILED!');
    console.log('\n=== TEST FAILED: Certificate was not deleted ===');
    // Manual cleanup
    await db.delete(certificates).where(eq(certificates.id, certificate.id));
    await db.delete(users).where(eq(users.id, testUser.id));
  }
}

testCertificateCascade()
  .then(() => {
    console.log('\nTest complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Test failed:', error);
    process.exit(1);
  });
