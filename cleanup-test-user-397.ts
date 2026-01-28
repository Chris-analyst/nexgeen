import { db } from './lib/db/index';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser() {
  try {
    await db.delete(users).where(eq(users.email, 'feature397@test.com'));
    console.log('Test user feature397@test.com deleted successfully');
  } catch (error) {
    console.error('Error deleting test user:', error);
  }
  process.exit(0);
}

cleanupTestUser();
