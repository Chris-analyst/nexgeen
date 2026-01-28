import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function setupVisibilityTest() {
  console.log('Setting up visibility test data...\n');

  // Find first candidate and set to private
  const candidates = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(3);

  if (candidates.length < 3) {
    console.log('Not enough candidates to test');
    process.exit(1);
  }

  // Set first candidate to private
  await db
    .update(candidateProfiles)
    .set({ visibility: 'private' })
    .where(eq(candidateProfiles.userId, candidates[0].id));
  console.log(`✅ Set ${candidates[0].name} (${candidates[0].email}) to PRIVATE`);

  // Set second candidate to employers_only
  await db
    .update(candidateProfiles)
    .set({ visibility: 'employers_only' })
    .where(eq(candidateProfiles.userId, candidates[1].id));
  console.log(`✅ Set ${candidates[1].name} (${candidates[1].email}) to EMPLOYERS_ONLY`);

  // Keep third candidate as public (default)
  console.log(`✅ Keeping ${candidates[2].name} (${candidates[2].email}) as PUBLIC`);

  console.log('\n✅ Test data setup complete!');
  console.log('\nExpected behavior:');
  console.log('  - Private profile should NOT appear in public candidate search');
  console.log('  - Employers-only profile SHOULD appear (no employer role yet)');
  console.log('  - Public profile SHOULD appear');

  process.exit(0);
}

setupVisibilityTest().catch(console.error);
