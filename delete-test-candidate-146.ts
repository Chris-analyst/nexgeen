import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function deleteTestCandidate() {
  const userId = '7a844b6c-5dea-45d6-8566-5422ba50468c';

  try {
    // Delete user (will cascade delete candidate profile)
    await db.delete(users).where(eq(users.id, userId));
    console.log('✅ Test user and candidate deleted:', userId);
    console.log('');
    console.log('Now test this URL: http://localhost:3000/candidates/' + userId);
    console.log('Expected: 404 page or "Candidate not found" message');
  } catch (error) {
    console.error('❌ Error deleting test candidate:', error);
  } finally {
    process.exit(0);
  }
}

deleteTestCandidate();
