import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #247...');

  const testEmails = [
    'admin247@example.com',
    'candidate247_available1@example.com',
    'candidate247_available2@example.com',
    'candidate247_available3@example.com',
    'candidate247_notavailable1@example.com',
    'candidate247_employed1@example.com',
  ];

  for (const email of testEmails) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user) {
      // Delete candidate profile first (foreign key constraint)
      await db
        .delete(candidateProfiles)
        .where(eq(candidateProfiles.userId, user.id));

      // Delete user
      await db
        .delete(users)
        .where(eq(users.id, user.id));

      console.log('Deleted:', email);
    }
  }

  console.log('Test data cleanup complete!');
}

cleanupTestData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error cleaning up test data:', error);
    process.exit(1);
  });
