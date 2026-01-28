import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkVisibilitySettings() {
  console.log('Checking candidate profile visibility settings...\n');

  // Get all candidates with their visibility settings
  const allCandidates = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      visibility: candidateProfiles.visibility,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId));

  console.log(`Total candidates: ${allCandidates.length}\n`);

  // Count by visibility
  const publicCount = allCandidates.filter(c => c.visibility === 'public').length;
  const privateCount = allCandidates.filter(c => c.visibility === 'private').length;
  const employersOnlyCount = allCandidates.filter(c => c.visibility === 'employers_only').length;

  console.log(`Public profiles: ${publicCount}`);
  console.log(`Private profiles: ${privateCount}`);
  console.log(`Employers-only profiles: ${employersOnlyCount}\n`);

  // Show sample candidates for each visibility type
  console.log('Sample private profiles (should NOT appear in public results):');
  const privateProfiles = allCandidates.filter(c => c.visibility === 'private').slice(0, 5);
  privateProfiles.forEach(p => {
    console.log(`  - ${p.name} (${p.email}) - visibility: ${p.visibility}`);
  });

  console.log('\nSample employers-only profiles (should appear in public results for now):');
  const employersOnlyProfiles = allCandidates.filter(c => c.visibility === 'employers_only').slice(0, 5);
  employersOnlyProfiles.forEach(p => {
    console.log(`  - ${p.name} (${p.email}) - visibility: ${p.visibility}`);
  });

  console.log('\nSample public profiles (should appear in public results):');
  const publicProfiles = allCandidates.filter(c => c.visibility === 'public').slice(0, 5);
  publicProfiles.forEach(p => {
    console.log(`  - ${p.name} (${p.email}) - visibility: ${p.visibility}`);
  });

  process.exit(0);
}

checkVisibilitySettings().catch(console.error);
