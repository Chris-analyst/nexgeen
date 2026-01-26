import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { sql, eq } from 'drizzle-orm';

async function checkFrontendData() {
  console.log('Checking for candidates with frontend/front-end skills...\n');

  // Check if any candidates have frontend skills
  const profiles = await db.select({
    name: users.name,
    skills: candidateProfiles.skills,
  })
  .from(candidateProfiles)
  .innerJoin(users, eq(candidateProfiles.userId, users.id))
  .where(
    sql`exists (
      select 1 from jsonb_array_elements_text(${candidateProfiles.skills}) as skill
      where skill ILIKE ${'%front%'}
    )`
  );

  console.log(`Found ${profiles.length} candidates with 'front' in skills:`);
  profiles.forEach((p, i) => {
    console.log(`\n${i+1}. ${p.name}`);
    console.log(`   Skills: ${JSON.stringify(p.skills)}`);
  });

  // Also check all skills to see what we have
  const allSkills = await db.select({
    skills: candidateProfiles.skills,
  }).from(candidateProfiles);

  console.log('\n\nAll unique skills in database:');
  const skillSet = new Set<string>();
  allSkills.forEach(p => {
    (p.skills || []).forEach((s: string) => skillSet.add(s));
  });
  console.log(Array.from(skillSet).sort());
}

checkFrontendData().catch(console.error);
