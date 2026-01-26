import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';

(async () => {
  const profile = await db.query.candidateProfiles.findFirst({
    where: (profiles, { eq }) => eq(profiles.userId, '97e8690a-33e9-4306-9978-772acaa8925c')
  });
  console.log('Profile found:', !!profile);
  if (profile) {
    console.log('Phone:', profile.phone);
    console.log('Location:', profile.location);
  }
  process.exit(0);
})();
