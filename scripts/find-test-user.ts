import { db } from './lib/db/drizzle';
import { users, enrollments, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findTestUser() {
  // Find any user with an enrollment
  const usersWithEnrollments = await db
    .select({
      userId: users.id,
      userEmail: users.email,
      userName: users.name,
      programId: programs.id,
      programTitle: programs.title
    })
    .from(users)
    .innerJoin(enrollments, eq(users.id, enrollments.userId))
    .innerJoin(programs, eq(enrollments.programId, programs.id))
    .limit(5);

  console.log('Users with enrollments:');
  for (const u of usersWithEnrollments) {
    console.log(`- ${u.userEmail} (${u.userName})`);
    console.log(`  Program: ${u.programTitle}`);
    console.log(`  User ID: ${u.userId}`);
    console.log(`  Program ID: ${u.programId}`);
    console.log('');
  }

  // Also check if we have any simple test users we know the password for
  const simpleTestUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature153@test.com'))
    .limit(1);

  if (simpleTestUsers.length > 0) {
    console.log('Found feature153@test.com:', simpleTestUsers[0]);
  }
}

findTestUser().catch(console.error);
