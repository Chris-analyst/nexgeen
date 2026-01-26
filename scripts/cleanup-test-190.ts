import { db } from '../lib/db/drizzle';
import { consultations, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  await db.delete(consultations).where(eq(consultations.topic, 'Test past date validation'));
  await db.delete(consultations).where(eq(consultations.topic, 'Test todays date validation'));
  await db.delete(consultations).where(eq(consultations.topic, 'Test future date validation'));
  await db.delete(users).where(eq(users.email, 'test-190-regression@example.com'));
  console.log('Cleanup complete');
  process.exit(0);
}

cleanup().catch(console.error);
