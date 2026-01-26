/**
 * Feature #245: File upload concurrent handling
 *
 * Cleans up test data after verification.
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { unlink } from 'fs/promises';
import { join } from 'path';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #245...\n');

  try {
    // Get test user
    const testUser = await db.query.users.findFirst({
      where: eq(users.email, 'testuser245@example.com'),
    });

    if (!testUser) {
      console.log('✅ No test data found');
      return;
    }

    // Get profile to check for uploaded files
    const profile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, testUser.id),
    });

    // Delete uploaded test files
    if (profile?.resumeUrl) {
      try {
        const filename = profile.resumeUrl.split('/').pop();
        if (filename && filename.startsWith('resume-')) {
          const filepath = join(process.cwd(), 'public', 'resumes', filename);
          await unlink(filepath);
          console.log(`✅ Deleted file: ${filename}`);
        }
      } catch (error) {
        // File might not exist, that's ok
        console.log('ℹ️  File already deleted or not found');
      }
    }

    // Delete candidate profile
    await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, testUser.id));
    console.log('✅ Candidate profile deleted');

    // Delete test user
    await db.delete(users).where(eq(users.id, testUser.id));
    console.log('✅ Test user deleted');

    console.log('\n✅ Test data cleanup complete');
  } catch (error) {
    console.error('❌ Error cleaning up test data:', error);
    throw error;
  }
}

cleanupTestData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    process.exit(1);
  });
