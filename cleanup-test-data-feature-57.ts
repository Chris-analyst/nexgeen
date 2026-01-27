import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestStudent() {
  const email = 'test_student_57@example.com';

  try {
    await db.delete(users).where(eq(users.email, email));
    console.log('✅ Test student deleted:', email);
  } catch (error) {
    console.error('❌ Error deleting test student:', error);
  } finally {
    process.exit(0);
  }
}

cleanupTestStudent();
