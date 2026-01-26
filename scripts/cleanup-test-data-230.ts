import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData230() {
  console.log('Cleaning up test data for feature #230...');

  // Find the test consultation
  const consultation = await db.query.consultations.findFirst({
    where: eq(consultations.topic, 'FEATURE_230_TEST_OVERDUE'),
  });

  if (consultation) {
    await db.delete(consultations).where(eq(consultations.id, consultation.id));
    console.log('✓ Deleted test consultation');
  }

  // Find the test user
  const user = await db.query.users.findFirst({
    where: eq(users.email, 'feature_230_test@example.com'),
  });

  if (user) {
    await db.delete(users).where(eq(users.id, user.id));
    console.log('✓ Deleted test user');
  }

  console.log('');
  console.log('Test data cleanup complete!');
  process.exit(0);
}

cleanupTestData230().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
