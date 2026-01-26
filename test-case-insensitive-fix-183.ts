import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';

async function testCaseInsensitiveSearch() {
  console.log('Testing Case-Insensitive Search Implementation\n');
  console.log('='.repeat(60));

  // Test skills with different cases
  console.log('\n--- Skills Search (Case-Insensitive) ---');
  const skillsTests = [
    { search: 'react', expected: 13 },
    { search: 'React', expected: 13 },
    { search: 'REACT', expected: 13 },
    { search: 'python', expected: 7 },
    { search: 'Python', expected: 7 },
    { search: 'PYTHON', expected: 7 },
    { search: 'javascript', expected: 5 },
    { search: 'JavaScript', expected: 5 },
    { search: 'JAVASCRIPT', expected: 5 },
  ];

  for (const { search, expected } of skillsTests) {
    const conditions = [
      sql`exists (
        select 1 from jsonb_array_elements_text(${candidateProfiles.skills}) as skill
        where skill ILIKE ${search}
      )`
    ];

    const results = await db
      .select({
        id: users.id,
        name: users.name,
        skills: candidateProfiles.skills,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(and(...conditions));

    const status = results.length === expected ? '✅' : '❌';
    console.log(`${status} Search for "${search}": ${results.length} results (expected ${expected})`);

    if (results.length > 0 && results.length <= 3) {
      results.slice(0, 3).forEach((r) => {
        const matchingSkills = r.skills.filter((s: string) =>
          s.toLowerCase() === search.toLowerCase()
        );
        console.log(`     - ${r.name}: has matching skills: ${JSON.stringify(matchingSkills)}`);
      });
    }
  }

  // Test location with different cases
  console.log('\n--- Location Search (Case-Insensitive) ---');
  const locationTests = [
    { search: 'austin', expected: 12 },
    { search: 'Austin', expected: 12 },
    { search: 'AUSTIN', expected: 12 },
    { search: 'san francisco', expected: 1 },
    { search: 'San Francisco', expected: 1 },
    { search: 'SAN FRANCISCO', expected: 1 },
    { search: 'new york', expected: 1 },
    { search: 'New York', expected: 1 },
    { search: 'NEW YORK', expected: 1 },
  ];

  for (const { search, expected } of locationTests) {
    const conditions = [
      sql`${candidateProfiles.location} ILIKE ${`%${search}%`}`
    ];

    const results = await db
      .select({
        id: users.id,
        name: users.name,
        location: candidateProfiles.location,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(and(...conditions));

    const status = results.length === expected ? '✅' : '❌';
    console.log(`${status} Search for "${search}": ${results.length} results (expected ${expected})`);

    if (results.length > 0 && results.length <= 3) {
      results.slice(0, 3).forEach((r) => {
        console.log(`     - ${r.name}: location="${r.location}"`);
      });
    }
  }

  // Test combined skills + location
  console.log('\n--- Combined Skills + Location Search (Case-Insensitive) ---');
  const combinedTests = [
    { skills: 'react', location: 'austin', expected: 4 },
    { skills: 'React', location: 'Austin', expected: 4 },
    { skills: 'REACT', location: 'AUSTIN', expected: 4 },
    { skills: 'python', location: 'austin', expected: 1 },
    { skills: 'Python', location: 'Austin', expected: 1 },
  ];

  for (const { skills, location, expected } of combinedTests) {
    const conditions = [
      sql`exists (
        select 1 from jsonb_array_elements_text(${candidateProfiles.skills}) as skill
        where skill ILIKE ${skills}
      )`,
      sql`${candidateProfiles.location} ILIKE ${`%${location}%`}`
    ];

    const results = await db
      .select({
        id: users.id,
        name: users.name,
        skills: candidateProfiles.skills,
        location: candidateProfiles.location,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
      .where(and(...conditions));

    const status = results.length === expected ? '✅' : '❌';
    console.log(`${status} Skills="${skills}", Location="${location}": ${results.length} results (expected ${expected})`);

    if (results.length > 0 && results.length <= 3) {
      results.slice(0, 3).forEach((r) => {
        console.log(`     - ${r.name}: skills=${JSON.stringify(r.skills)}, location="${r.location}"`);
      });
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ All tests completed!');
  process.exit(0);
}

testCaseInsensitiveSearch().catch(console.error);
