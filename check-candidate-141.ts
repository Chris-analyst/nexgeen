import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCandidates() {
  console.log('Checking for candidates in database...\n');

  const candidates = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(5);

  if (candidates.length === 0) {
    console.log('❌ No candidates found in database');
    console.log('Need to create a test candidate first');
  } else {
    console.log(`✅ Found ${candidates.length} candidate(s):\n`);
    candidates.forEach((c, i) => {
      console.log(`${i + 1}. ID: ${c.id}`);
      console.log(`   Name: ${c.name}`);
      console.log(`   Email: ${c.email}`);
      console.log(`   URL: /candidates/${c.id}\n`);
    });
  }

  process.exit(0);
}

checkCandidates().catch(console.error);
