import { db } from './lib/db/drizzle';
import { candidateProfiles } from './lib/db/schema';

async function checkSkills() {
  const profiles = await db.select({
    skills: candidateProfiles.skills
  }).from(candidateProfiles).limit(10);

  console.log('Sample skills from database:');
  profiles.forEach((p, i) => {
    console.log(`${i+1}. ${JSON.stringify(p.skills)}`);
  });
}

checkSkills().catch(console.error);
