import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { sql, eq } from 'drizzle-orm';

async function checkCurrentSearchBehavior() {
  console.log('Checking current search behavior...\n');

  // Check existing skills in database (case variations)
  const allCandidates = await db
    .select({
      id: users.id,
      name: users.name,
      skills: candidateProfiles.skills,
      location: candidateProfiles.location,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(10);

  console.log('Sample candidates from database:');
  allCandidates.forEach((c) => {
    console.log(`- ${c.name}: skills=${JSON.stringify(c.skills)}, location=${c.location}`);
  });

  // Test case-sensitive skills search
  console.log('\n--- Testing Skills Search (Current Behavior) ---');

  const testSearches = ['react', 'React', 'REACT', 'python', 'Python', 'PYTHON'];

  for (const search of testSearches) {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        skills: candidateProfiles.skills,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(sql`${candidateProfiles.skills}::jsonb ? ${search}`);

    console.log(`Search for "${search}": ${results.length} results`);
    if (results.length > 0 && results.length <= 3) {
      results.forEach((r) => {
        console.log(`  - ${r.name}: ${JSON.stringify(r.skills)}`);
      });
    }
  }

  // Test case-sensitive location search
  console.log('\n--- Testing Location Search (Current Behavior) ---');

  const locationTests = ['austin', 'Austin', 'AUSTIN', 'texas', 'Texas', 'TEXAS'];

  for (const search of locationTests) {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        location: candidateProfiles.location,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(sql`${candidateProfiles.location} ILIKE ${`%${search}%`}`);

    console.log(`Search for "${search}": ${results.length} results`);
    if (results.length > 0 && results.length <= 3) {
      results.forEach((r) => {
        console.log(`  - ${r.name}: ${r.location}`);
      });
    }
  }

  process.exit(0);
}

checkCurrentSearchBehavior().catch(console.error);
