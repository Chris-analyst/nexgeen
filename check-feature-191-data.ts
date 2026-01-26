/**
 * Verify Feature #191: Check if profile was saved with valid URL
 */

import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkProfileData() {
  const user = await db.query.users.findFirst({
    where: eq(users.email, 'testuser191@example.com')
  });

  if (!user) {
    console.log('❌ Test user not found');
    process.exit(1);
  }

  const profile = await db.query.candidateProfiles.findFirst({
    where: eq(candidateProfiles.userId, user.id)
  });

  if (!profile) {
    console.log('❌ Profile not found');
    process.exit(1);
  }

  console.log('✅ Profile found:');
  console.log('   Portfolio URL:', profile.portfolioUrl || '(empty)');
  console.log('   GitHub URL:', profile.githubUrl || '(empty)');
  console.log('   LinkedIn URL:', profile.linkedinUrl || '(empty)');

  if (profile.portfolioUrl === 'https://valid.com') {
    console.log('\n✅ VALID URL SAVED CORRECTLY!');
    console.log('   The valid URL "https://valid.com" was saved to the database.');
    process.exit(0);
  } else {
    console.log('\n❌ URL not saved correctly');
    console.log('   Expected: https://valid.com');
    console.log('   Actual:', profile.portfolioUrl);
    process.exit(1);
  }
}

checkProfileData().catch(console.error);
