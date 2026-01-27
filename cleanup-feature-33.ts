import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  try {
    const email = 'admin-feature-33-test@example.com';

    console.log('Deleting test admin...');
    await db.delete(users).where(eq(users.email, email));

    console.log('✅ Test data cleaned up successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanupTestData();
