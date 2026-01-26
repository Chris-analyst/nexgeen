import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkResumeUpload() {
  try {
    // Find user by email
    const user = await db.query.users.findFirst({
      where: eq(users.email, 'testuser201@example.com')
    });

    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('✅ User found:', user.id);

    // Get candidate profile
    const profile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    if (!profile) {
      console.log('❌ Profile not found');
      process.exit(1);
    }

    console.log('✅ Profile found');
    console.log('Resume URL:', profile.resumeUrl || '❌ No resume URL');
    console.log('Full profile:', JSON.stringify(profile, null, 2));
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    process.exit(0);
  }
}

checkResumeUpload();
