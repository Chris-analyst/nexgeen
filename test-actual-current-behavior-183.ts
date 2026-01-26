import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { sql, eq, like } from 'drizzle-orm';

async function testActualCurrentBehavior() {
  console.log('Testing ACTUAL current API behavior...\n');

  // Test with LIKE (case-sensitive, what the API currently uses)
  console.log('--- Location Search with LIKE (case-sensitive) ---');
  const locationTests = ['austin', 'Austin', 'AUSTIN'];

  for (const search of locationTests) {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        location: candidateProfiles.location,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(like(candidateProfiles.location, `%${search}%`));

    console.log(`LIKE search for "${search}": ${results.length} results`);
  }

  // Test with ILIKE (case-insensitive)
  console.log('\n--- Location Search with ILIKE (case-insensitive) ---');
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

    console.log(`ILIKE search for "${search}": ${results.length} results`);
  }

  // Test skills with case-sensitive JSONB operator
  console.log('\n--- Skills Search (JSONB ? operator, case-sensitive) ---');
  const skillsTests = ['react', 'React', 'REACT'];

  for (const search of skillsTests) {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        skills: candidateProfiles.skills,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(sql`${candidateProfiles.skills}::jsonb ? ${search}`);

    console.log(`JSONB ? search for "${search}": ${results.length} results`);
    if (results.length > 0 && results.length <= 3) {
      results.slice(0, 3).forEach((r) => {
        console.log(`  - ${r.name}: skills include "${search}"? ${JSON.stringify(r.skills).includes(search)}`);
      });
    }
  }

  console.log('\n--- Skills Search with case-insensitive JSONB query ---');
  // Test case-insensitive skills search
  for (const search of skillsTests) {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        skills: candidateProfiles.skills,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(
        sql`exists (
          select 1 from jsonb_array_elements_text(${candidateProfiles.skills}) as skill
          where skill ILIKE ${search}
        )`
      );

    console.log(`Case-insensitive search for "${search}": ${results.length} results`);
    if (results.length > 0 && results.length <= 3) {
      results.slice(0, 3).forEach((r) => {
        const hasMatch = r.skills.some((s: string) => s.toLowerCase() === search.toLowerCase());
        console.log(`  - ${r.name}: has case-insensitive match? ${hasMatch}, skills=${JSON.stringify(r.skills)}`);
      });
    }
  }

  process.exit(0);
}

testActualCurrentBehavior().catch(console.error);
