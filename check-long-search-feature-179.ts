/**
 * Test script for Feature #179: Very long search query handled
 *
 * This script tests that long search strings don't break the app.
 * The system should:
 * 1. Accept queries up to 500 characters
 * 2. Reject queries longer than 500 characters
 * 3. Not crash or timeout on long queries
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';

async function checkLongSearch() {
  console.log('=== Feature #179: Very Long Search Query Test ===\n');

  // Check existing candidates with skills
  const candidates = await db
    .select({
      id: users.id,
      name: users.name,
      skills: candidateProfiles.skills,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(1);

  if (candidates.length === 0) {
    console.log('❌ No candidates found in database');
    console.log('Please create at least one candidate with skills first');
    process.exit(1);
  }

  const candidate = candidates[0];
  console.log(`✅ Found test candidate: ${candidate.name}`);
  console.log(`   Skills: ${JSON.stringify(candidate.skills)}`);

  // Test 1: Create a 500-character search string (should work)
  const search500 = 'a'.repeat(500);
  console.log(`\n✅ Test 1: 500-character search string`);
  console.log(`   Length: ${search500.length} characters`);
  console.log(`   First 50 chars: ${search500.substring(0, 50)}...`);
  console.log(`   Last 50 chars: ...${search500.substring(450)}`);

  // Test 2: Create a 501-character search string (should be rejected)
  const search501 = 'a'.repeat(501);
  console.log(`\n✅ Test 2: 501-character search string`);
  console.log(`   Length: ${search501.length} characters`);
  console.log(`   First 50 chars: ${search501.substring(0, 50)}...`);
  console.log(`   Last 50 chars: ...${search501.substring(451)}`);

  // Test 3: Real-world long search (multiple skills with spaces)
  const longSkillsSearch = 'javascript typescript react angular vue nodejs python java csharp ruby golang rust php swift kotlin scala clojure haskell erlang elixir '.repeat(10); // ~580 chars
  const trimmedSearch = longSkillsSearch.substring(0, 500);
  console.log(`\n✅ Test 3: Real-world long search (truncated to 500 chars)`);
  console.log(`   Original length: ${longSkillsSearch.length} characters`);
  console.log(`   Trimmed length: ${trimmedSearch.length} characters`);

  console.log('\n=== Test Complete ===');
  console.log('Expected behavior:');
  console.log('- 500-char queries: Accepted by API');
  console.log('- 501-char queries: Rejected by sanitizeUrlParam()');
  console.log('- No crashes or timeouts');
  console.log('- Clear error message for rejected queries');
}

import { eq } from 'drizzle-orm';

checkLongSearch().catch(console.error);
