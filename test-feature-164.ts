import { db } from './lib/db/drizzle';
import { cohorts, applications, users, programs, courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function setupFeature164Test() {
  const timestamp = Date.now();
  const testSuffix = `164_${timestamp}`;

  console.log('Setting up test data for Feature #164...');

  // 1. Create test student
  const studentEmail = `test-student-${testSuffix}@nexgeen.test`;
  const passwordHash = await bcrypt.hash('Test123!', 10);
  const [student] = await db.insert(users).values({
    email: studentEmail,
    passwordHash,
    name: `Test Student ${testSuffix}`,
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✓ Created test student:', student.email);

  // 2. Get first instructor-led program (DevOps Engineering)
  const [program] = await db.select().from(programs).where(eq(programs.name, 'DevOps Engineering')).limit(1);

  if (!program) {
    console.error('❌ DevOps Engineering program not found!');
    process.exit(1);
  }

  console.log('✓ Found program:', program.name);

  // 3. Create a test cohort
  const [cohort] = await db.insert(cohorts).values({
    programId: program.id,
    name: `Test Cohort ${testSuffix}`,
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
    capacity: 30,
    status: 'upcoming',
  }).returning();

  console.log('✓ Created cohort:', cohort.name, 'ID:', cohort.id);

  // 4. Create applications for this cohort
  const applicationCount = 3;
  const createdApplications = [];

  for (let i = 0; i < applicationCount; i++) {
    const [app] = await db.insert(applications).values({
      cohortId: cohort.id,
      userId: student.id,
      status: 'pending',
      coverLetter: `Test application ${i + 1} for cohort deletion test`,
    }).returning();

    createdApplications.push(app);
    console.log(`✓ Created application ${i + 1}:`, app.id);
  }

  console.log('\n=== TEST DATA CREATED ===');
  console.log('Program:', program.name, 'ID:', program.id);
  console.log('Cohort:', cohort.name, 'ID:', cohort.id);
  console.log('Student:', student.email, 'ID:', student.id);
  console.log('Applications created:', createdApplications.length);
  console.log('\nTo test:');
  console.log('1. Navigate to cohort management');
  console.log('2. Delete the cohort:', cohort.name);
  console.log('3. Check that applications are properly handled (deleted or orphaned)');
  console.log('4. Verify no broken references remain');

  process.exit(0);
}

setupFeature164Test().catch(console.error);
