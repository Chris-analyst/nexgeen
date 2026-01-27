import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

async function checkUploads() {
  const email = 'feature245test@example.com';

  try {
    const user = await db.query.users.findFirst({
      where: eq(users.email, email)
    });

    if (!user) {
      console.log('❌ Test user not found');
      process.exit(1);
    }

    console.log('✅ Found user:', user.id);

    const profile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    if (!profile) {
      console.log('❌ No profile found');
      process.exit(1);
    }

    console.log('✅ Found profile');
    console.log('   Resume URL:', profile.resumeUrl || 'none');
    console.log('   Resume URL exists:', !!profile.resumeUrl);

    if (profile.resumeUrl) {
      const filename = profile.resumeUrl.split('/').pop();
      console.log('   Filename:', filename);

      const filepath = path.join(process.cwd(), 'storage', 'resumes', filename);

      if (fs.existsSync(filepath)) {
        const stats = fs.statSync(filepath);
        console.log('   File size:', stats.size, 'bytes');
        console.log('   File exists: ✅');
      } else {
        console.log('   File exists: ❌ (not found at expected path)');
      }
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }

  process.exit(0);
}

checkUploads();
