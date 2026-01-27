import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

(async () => {
  // Find a student user - we'll use the first one
  const [student] = await db
    .select()
    .from(users)
    .where(eq(users.role, 'student'))
    .limit(1);

  if (student) {
    console.log('Test Student User:');
    console.log('  Email:', student.email);
    console.log('  ID:', student.id);
    console.log('');
    console.log('For browser automation test, use:');
    console.log('  Email:', student.email);
    console.log('  Password: (use known test password or reset)');
  } else {
    console.log('No student users found');
  }

  process.exit(0);
})();
