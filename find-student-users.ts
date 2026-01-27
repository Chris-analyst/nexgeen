/**
 * Find existing student users in the database
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findStudentUsers() {
  const students = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(eq(users.role, 'student'))
    .limit(10);

  console.log(`Found ${students.length} student users:`);
  students.forEach((student) => {
    console.log(`  - ${student.name || 'No name'} (${student.email})`);
    console.log(`    ID: ${student.id}`);
  });

  if (students.length > 0) {
    console.log('\n✅ First student user:', students[0].id);
    console.log('   Email:', students[0].email);
  }
}

findStudentUsers();
