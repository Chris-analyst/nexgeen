import { db } from '../lib/db/drizzle';
import { candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyResume() {
  const email = 'feature_77_test@example.com';

  // Query user
  const users = await db.query.users.findMany({
    where: (users, { eq }) => eq(users.email, email)
  });

  if (users.length === 0) {
    console.log('❌ User not found');
    process.exit(1);
  }

  const userId = users[0].id;
  console.log('✅ User found:', userId);

  // Query candidate profile
  const profiles = await db.query.candidateProfiles.findMany({
    where: (profiles, { eq }) => eq(profiles.userId, userId)
  });

  if (profiles.length === 0) {
    console.log('❌ Candidate profile not found');
    process.exit(1);
  }

  const profile = profiles[0];
  console.log('✅ Candidate profile found');
  console.log('   Resume URL:', profile.resumeUrl);
  console.log('   Phone:', profile.phone);
  console.log('   Location:', profile.location);
  console.log('   About:', profile.about);

  // Verify resume URL matches expected format
  if (profile.resumeUrl && profile.resumeUrl.includes('/api/files/resumes/resume-')) {
    console.log('✅ Resume URL format is correct');
  } else {
    console.log('❌ Resume URL format is incorrect');
    process.exit(1);
  }

  // Extract filename from URL
  const filename = profile.resumeUrl.split('/').pop();
  console.log('   Filename:', filename);

  return { userId, filename, resumeUrl: profile.resumeUrl };
}

verifyResume()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
