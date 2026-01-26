import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';

(async () => {
  const profiles = await db.select().from(candidateProfiles);
  console.log('Total profiles:', profiles.length);
  const last = profiles[profiles.length - 1];
  if (last) {
    console.log('Last profile phone:', last.phone);
    console.log('Last profile location:', last.location);
    console.log('Last profile userId:', last.userId);
  }
  process.exit(0);
})();
