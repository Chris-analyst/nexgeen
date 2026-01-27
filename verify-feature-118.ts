import { db } from './lib/db/drizzle';
import { users, programs, cohorts, applications } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature118() {
  console.log('=== FEATURE #118 VERIFICATION ===\n');

  // 1. Check if test student exists
  const testStudentEmail = 'feature118@test.com';
  let student = await db.query.users.findFirst({
    where: eq(users.email, testStudentEmail),
  });

  if (!student) {
    console.log('❌ Test student not found. Creating...');
    const [newStudent] = await db.insert(users).values({
      email: testStudentEmail,
      name: 'Feature 118 Test Student',
      role: 'student',
      passwordHash: 'test_hash',
    }).returning();
    student = newStudent;
    console.log('✅ Created test student:', student.id);
  } else {
    console.log('✅ Found test student:', student.id);
  }

  // 2. Check if test admin exists
  const testAdminEmail = 'admin118@test.com';
  let admin = await db.query.users.findFirst({
    where: eq(users.email, testAdminEmail),
  });

  if (!admin) {
    console.log('❌ Test admin not found. Creating...');
    const [newAdmin] = await db.insert(users).values({
      email: testAdminEmail,
      name: 'Feature 118 Test Admin',
      role: 'admin',
      passwordHash: 'test_hash',
    }).returning();
    admin = newAdmin;
    console.log('✅ Created test admin:', admin.id);
  } else {
    console.log('✅ Found test admin:', admin.id);
  }

  // 3. Find or create instructor-led program with cohort
  let program = await db.query.programs.findFirst({
    where: eq(programs.type, 'instructor_led'),
  });

  if (!program) {
    console.log('❌ No instructor-led program found. Creating...');
    const [newProgram] = await db.insert(programs).values({
      title: 'Feature 118 Test Program',
      description: 'Test program for feature 118 verification',
      type: 'instructor_led',
      instructorLedPrice: 1000,
      selfPacedPrice: 500,
      isPublished: true,
    }).returning();
    program = newProgram;
    console.log('✅ Created test program:', program.id);
  } else {
    console.log('✅ Found test program:', program.id);
  }

  // 4. Create cohort for the program
  let cohort = await db.query.cohorts.findFirst({
    where: eq(cohorts.programId, program.id),
  });

  if (!cohort) {
    console.log('❌ No cohort found. Creating...');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 7);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 3);

    const [newCohort] = await db.insert(cohorts).values({
      programId: program.id,
      name: 'Feature 118 Cohort',
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      capacity: 30,
      currentEnrollment: 0,
      status: 'upcoming',
    }).returning();
    cohort = newCohort;
    console.log('✅ Created test cohort:', cohort.id);
  } else {
    console.log('✅ Found test cohort:', cohort.id);
  }

  // 5. Clean up any existing application
  const existingApplication = await db.query.applications.findFirst({
    where: eq(applications.userId, student.id),
  });

  if (existingApplication) {
    console.log('⚠️  Cleaning up existing application:', existingApplication.id);
    await db.delete(applications).where(eq(applications.id, existingApplication.id));
    console.log('✅ Deleted existing application');
  }

  console.log('\n=== TEST DATA READY ===');
  console.log('Student:', testStudentEmail);
  console.log('Admin:', testAdminEmail);
  console.log('Program:', program.title);
  console.log('Cohort:', cohort.name);
  console.log('\nTo test manually:');
  console.log('1. Login as student:', testStudentEmail);
  console.log('2. Apply to program:', program.id, 'cohort:', cohort.id);
  console.log('3. Logout and login as admin:', testAdminEmail);
  console.log('4. Approve the application');
  console.log('5. Logout and login as student to verify status update');

  process.exit(0);
}

verifyFeature118().catch(console.error);
