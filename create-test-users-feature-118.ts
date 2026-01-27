import { db } from './lib/db/drizzle';
import { users, programs, cohorts } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestUsers() {
  console.log('=== Creating Test Users for Feature #118 ===\n');

  const password = 'Test1234!';
  const hashedPassword = await bcrypt.hash(password, 10);

  // 1. Create or update test student
  const studentEmail = 'feature118@test.com';
  let student = await db.query.users.findFirst({
    where: eq(users.email, studentEmail),
  });

  if (student) {
    await db.update(users)
      .set({ passwordHash: hashedPassword })
      .where(eq(users.id, student.id));
    console.log('✅ Updated student password:', studentEmail);
  } else {
    const [newStudent] = await db.insert(users).values({
      email: studentEmail,
      name: 'Feature 118 Test Student',
      role: 'student',
      passwordHash: hashedPassword,
    }).returning();
    student = newStudent;
    console.log('✅ Created student:', studentEmail);
  }

  // 2. Create or update test admin
  const adminEmail = 'admin118@test.com';
  let admin = await db.query.users.findFirst({
    where: eq(users.email, adminEmail),
  });

  if (admin) {
    await db.update(users)
      .set({ passwordHash: hashedPassword, role: 'admin' })
      .where(eq(users.id, admin.id));
    console.log('✅ Updated admin password:', adminEmail);
  } else {
    const [newAdmin] = await db.insert(users).values({
      email: adminEmail,
      name: 'Feature 118 Test Admin',
      role: 'admin',
      passwordHash: hashedPassword,
    }).returning();
    admin = newAdmin;
    console.log('✅ Created admin:', adminEmail);
  }

  // 3. Find instructor-led program
  let program = await db.query.programs.findFirst({
    where: eq(programs.type, 'instructor_led'),
  });

  if (!program) {
    const [newProgram] = await db.insert(programs).values({
      title: 'Feature 118 Test Program',
      description: 'Test program for feature 118 verification',
      type: 'instructor_led',
      instructorLedPrice: 1000,
      selfPacedPrice: 500,
      isPublished: true,
    }).returning();
    program = newProgram;
    console.log('✅ Created program:', program.id);
  } else {
    console.log('✅ Found program:', program.id, '-', program.title);
  }

  // 4. Create cohort
  let cohort = await db.query.cohorts.findFirst({
    where: eq(cohorts.programId, program.id),
  });

  if (!cohort) {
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
    console.log('✅ Created cohort:', cohort.id);
  } else {
    console.log('✅ Found cohort:', cohort.id, '-', cohort.name);
  }

  console.log('\n=== CREDENTIALS ===');
  console.log('Student Email:', studentEmail);
  console.log('Admin Email:', adminEmail);
  console.log('Password:', password);
  console.log('\nProgram ID:', program.id);
  console.log('Cohort ID:', cohort.id);

  process.exit(0);
}

createTestUsers().catch(console.error);
