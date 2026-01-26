import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';

async function checkLocations() {
  const profiles = await db.query.candidateProfiles.findMany();
  console.log('Locations in database:');
  profiles.forEach(p => {
    console.log(`  - '${p.location}'`);
  });
}
checkLocations().catch(console.error);
