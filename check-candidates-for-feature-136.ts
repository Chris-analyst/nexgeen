import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCandidates() {
  console.log('Checking for existing candidates...\n');

  const candidates = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      location: candidateProfiles.location,
      skills: candidateProfiles.skills,
      employmentType: candidateProfiles.employmentType,
      availabilityStatus: candidateProfiles.availabilityStatus,
      isStudent: candidateProfiles.isStudent,
      isGraduate: candidateProfiles.isGraduate,
    })
    .from(users)
    .leftJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(10);

  console.log(`Total candidates found: ${candidates.length}\n`);

  candidates.forEach((c, i) => {
    console.log(`${i + 1}. ${c.name || 'No name'} (${c.email})`);
    console.log(`   Location: ${c.location || 'Not set'}`);
    console.log(`   Skills: ${c.skills?.join(', ') || 'None'}`);
    console.log(`   Employment: ${c.employmentType}`);
    console.log(`   Availability: ${c.availabilityStatus}`);
    console.log(`   Student: ${c.isStudent ? 'Yes' : 'No'}`);
    console.log(`   Graduate: ${c.isGraduate ? 'Yes' : 'No'}`);
    console.log('');
  });
}

checkCandidates().catch(console.error);
