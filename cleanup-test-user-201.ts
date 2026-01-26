import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { unlink } from 'fs/promises';

async function cleanupTestData() {
  try {
    // Find user
    const user = await db.query.users.findFirst({
      where: eq(users.email, 'testuser201@example.com')
    });

    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    // Get profile to find resume URL
    const profile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    // Delete resume file if exists
    if (profile?.resumeUrl) {
      const filename = profile.resumeUrl.split('/').pop();
      const filepath = `public/resumes/${filename}`;
      try {
        await unlink(filepath);
        console.log('✅ Resume file deleted:', filepath);
      } catch (error) {
        console.log('⚠️  Resume file not found or already deleted');
      }
    }

    // Delete profile
    await db.delete(candidateProfiles)
      .where(eq(candidateProfiles.userId, user.id));
    console.log('✅ Profile deleted');

    // Delete user
    await db.delete(users)
      .where(eq(users.id, user.id));
    console.log('✅ User deleted');

    console.log('✅ Cleanup complete');
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    process.exit(0);
  }
}

cleanupTestData();
