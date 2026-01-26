import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkPhone195() {
  const email = 'test-feature-195@example.com';

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    with: {
      candidateProfile: true,
    },
  });

  if (user?.candidateProfile) {
    console.log('✅ Phone number:', user.candidateProfile.phone || 'NOT SET');
    console.log('✅ Location:', user.candidateProfile.location || 'NOT SET');
    console.log('✅ Profile ID:', user.candidateProfile.id);
  } else {
    console.log('⚠️  Profile not found');
  }

  process.exit(0);
}

checkPhone195().catch(console.error);
