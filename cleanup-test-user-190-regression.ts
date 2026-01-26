import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  const email = 'test-190-regression@example.com';

  // Find the user
  const userResult = await db.select().from(users).where(eq(users.email, email));
  if (userResult.length === 0) {
    console.log('User not found, nothing to clean up');
    process.exit(0);
  }

  const user = userResult[0];

  // Delete consultations for this user
  const deletedConsultations = await db.delete(consultations).where(eq(consultations.userId, user.id)).returning();
  console.log(`Deleted ${deletedConsultations.length} consultations`);

  // Delete the user
  await db.delete(users).where(eq(users.id, user.id));
  console.log('Deleted test user:', email);

  process.exit(0);
}

cleanupTestData().catch(console.error);
