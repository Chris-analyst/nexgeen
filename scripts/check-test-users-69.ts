import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTestUsers() {
  console.log('Checking for existing test users...');

  // Check for test student user
  const testStudent = await db.query.users.findFirst({
    where: eq(users.email, 'test.student@example.com'),
  });

  if (testStudent) {
    console.log('✓ Found test student:', {
      id: testStudent.id,
      email: testStudent.email,
      name: testStudent.name,
      role: testStudent.role,
    });
  } else {
    console.log('✗ No test student found');
  }

  // Check for admin user
  const adminUser = await db.query.users.findFirst({
    where: eq(users.email, 'admin@nexgeen.com'),
  });

  if (adminUser) {
    console.log('✓ Found admin user:', {
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: adminUser.role,
    });
  } else {
    console.log('✗ No admin user found');
  }

  // List all student users
  const allStudents = await db.query.users.findMany({
    where: eq(users.role, 'student'),
    limit: 5,
  });

  console.log(`\nTotal students: ${allStudents.length}`);
  allStudents.forEach((student) => {
    console.log(`  - ${student.email} (${student.name || 'No name'})`);
  });

  process.exit(0);
}

checkTestUsers().catch(console.error);
