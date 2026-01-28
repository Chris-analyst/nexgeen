import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function findEnrolledStudent() {
  const enrolledUsers = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    role: users.role
  })
  .from(users)
  .innerJoin(enrollments, eq(users.id, enrollments.userId))
  .limit(5);

  console.log('Found enrolled students:');
  for (const user of enrolledUsers) {
    console.log(`- ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: ${user.role}`);
  }

  if (enrolledUsers.length > 0) {
    return enrolledUsers[0];
  }
  return null;
}

findEnrolledStudent().then(user => {
  if (user) {
    console.log("\nUsing test student:", user.email);
  } else {
    console.log('\nNo enrolled student found. Need to create test data.');
  }
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
