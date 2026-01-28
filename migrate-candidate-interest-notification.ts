import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function migrateCandidateInterestNotification() {
  console.log('Adding candidate_interest to notification_type enum...');

  try {
    await db.execute(sql`
      ALTER TYPE "notification_type" ADD VALUE IF NOT EXISTS 'candidate_interest';
    `);
    console.log('✓ Successfully added candidate_interest to notification_type enum');
    process.exit(0);
  } catch (error) {
    console.error('Error adding candidate_interest to enum:', error);
    process.exit(1);
  }
}

migrateCandidateInterestNotification();
