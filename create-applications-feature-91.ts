import { db } from './lib/db/drizzle';
import { users, applications, cohorts } from './lib/db/schema';

async function createApplications() {
  // Find the cohort we just created
  const cohortList = await db.query.cohorts.findMany({
    where: (cohorts, { eq }) => eq(cohorts.name, 'FEATURE_91_TEST_Cohort_1769509667137'),
  });

  if (!cohortList || cohortList.length === 0) {
    console.log('ERROR: Cohort not found');
    process.exit(1);
  }

  const cohort = cohortList[0];
  console.log('Found cohort:', cohort.id, cohort.name);

  // Create 3 test students
  const testStudents = [
    {
      name: 'Feature 91 Student 1',
      email: 'feature91student1@example.com',
    },
    {
      name: 'Feature 91 Student 2',
      email: 'feature91student2@example.com',
    },
    {
      name: 'Feature 91 Student 3',
      email: 'feature91student3@example.com',
    },
  ];

  const createdApplications = [];

  for (const student of testStudents) {
    // Check if student already exists
    let existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, student.email),
    });

    let userId;
    if (!existingUser) {
      // Create the user
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.hash('test123', 10);
      const [newUser] = await db.insert(users).values({
        name: student.name,
        email: student.email,
        passwordHash: hashedPassword,
        role: 'student',
      }).returning();
      userId = newUser.id;
      console.log('Created user:', userId, student.email);
    } else {
      userId = existingUser.id;
      console.log('Using existing user:', userId, student.email);
    }

    // Create application
    try {
      const [application] = await db.insert(applications).values({
        userId,
        cohortId: cohort.id,
        status: 'pending',
        appliedAt: new Date(),
      }).returning();

      createdApplications.push(application);
      console.log('Created application:', application.id, 'for', student.email);
    } catch (err: any) {
      if (err.code === '23505') {
        console.log('Application already exists for', student.email);
      } else {
        console.error('Error creating application:', err);
      }
    }
  }

  console.log('\nSummary:');
  console.log('  Cohort:', cohort.name);
  console.log('  Applications created:', createdApplications.length);
  console.log('  Application IDs:', createdApplications.map(a => a.id).join(', '));

  process.exit(0);
}

createApplications().catch(console.error);
