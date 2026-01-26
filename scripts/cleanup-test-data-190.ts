import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { or, like, eq } from 'drizzle-orm';

async function cleanupTestData() {
  // Delete test consultations
  const deletedConsultations = await db.delete(consultations)
    .where(or(
      like(consultations.topic, '%Test feature 190%'),
      like(consultations.topic, '%Test past date validation%'),
      like(consultations.topic, '%Test future date validation%'),
      like(consultations.topic, '%Test todays date%')
    ))
    .returning();

  console.log(`Deleted ${deletedConsultations.length} test consultations`);

  // Delete test user
  const deletedUsers = await db.delete(users)
    .where(eq(users.email, 'test@example.com'))
    .returning();

  if (deletedUsers.length > 0) {
    console.log(`Deleted test user: ${deletedUsers[0].email}`);
  }
}

cleanupTestData().then(() => process.exit(0));
