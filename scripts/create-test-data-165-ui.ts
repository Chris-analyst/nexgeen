import { db } from './lib/db/drizzle';
import { users, programs, enrollments, certificates } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestData() {
  console.log('=== Creating Test Data for Feature #165 UI Test ===\n');

  // Create a test user
  console.log('Creating test user...');
  const [testUser] = await db.insert(users)
    .values({
      name: 'CERTIFICATE_165_UI_TEST',
      email: 'cert165-ui@example.com',
      passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz123456', // bcrypt hash
      role: 'student',
      emailVerified: true,
    })
    .returning();

  console.log(`✓ User created: ${testUser.id}`);
  console.log(`  Email: ${testUser.email}`);

  // Create a test program
  console.log('\nCreating test program...');
  const [testProgram] = await db.insert(programs)
    .values({
      title: 'FEATURE_165_TEST_PROGRAM_UI',
      description: 'Test program for certificate cascade deletion - UI test',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: true,
      isFeatured: false,
    })
    .returning();

  console.log(`✓ Program created: ${testProgram.id}`);
  console.log(`  Title: ${testProgram.title}`);

  // Create enrollment
  console.log('\nCreating enrollment...');
  const [enrollment] = await db.insert(enrollments)
    .values({
      userId: testUser.id,
      programId: testProgram.id,
      status: 'completed',
      enrollmentDate: new Date(),
      completionDate: new Date(),
    })
    .returning();

  console.log(`✓ Enrollment created: ${enrollment.id}`);

  // Create certificate
  console.log('\nCreating certificate...');
  const [certificate] = await db.insert(certificates)
    .values({
      userId: testUser.id,
      programId: testProgram.id,
      certificateUrl: 'https://example.com/certificates/test-cert-165-ui.pdf',
      issuedAt: new Date(),
    })
    .returning();

  console.log(`✓ Certificate created: ${certificate.id}`);

  console.log('\n=== Test Data Created Successfully ===\n');
  console.log('PROGRAM ID FOR TESTING:', testProgram.id);
  console.log('PROGRAM TITLE:', testProgram.title);
  console.log('CERTIFICATE ID:', certificate.id);
  console.log('\nYou can now test the UI deletion at: http://localhost:3000/admin/programs');
}

createTestData()
  .then(() => {
    console.log('\nSetup complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Setup failed:', error);
    process.exit(1);
  });
