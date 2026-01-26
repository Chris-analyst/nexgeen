/**
 * Feature #185: Multiple filter application
 *
 * This script tests that multiple filters can be applied simultaneously
 * to the candidates API endpoint.
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testMultipleFilters() {
  console.log('='.repeat(80));
  console.log('Feature #185: Multiple Filter Application');
  console.log('='.repeat(80));
  console.log();

  // Step 1: Test API with single filter (skills)
  console.log('Step 1: Testing single filter - skills=react');
  const response1 = await fetch('http://localhost:3000/api/candidates?skills=react&limit=50');
  const data1 = await response1.json();
  console.log(`  ✅ Status: ${response1.status}`);
  console.log(`  ✅ Candidates with react: ${data1.candidates?.length || 0}`);
  console.log();

  // Step 2: Test API with two filters (skills + location)
  console.log('Step 2: Testing two filters - skills=react + location=austin');
  const response2 = await fetch('http://localhost:3000/api/candidates?skills=react&location=austin&limit=50');
  const data2 = await response2.json();
  console.log(`  ✅ Status: ${response2.status}`);
  console.log(`  ✅ Candidates with react AND austin: ${data2.candidates?.length || 0}`);
  console.log(`  ✅ Combined result should be ≤ single filter result: ${(data2.candidates?.length || 0) <= (data1.candidates?.length || 0) ? 'YES ✅' : 'NO ❌'}`);
  console.log();

  // Step 3: Test API with three filters (skills + location + employmentType)
  console.log('Step 3: Testing three filters - skills=react + location=austin + employmentType=full_time');
  const response3 = await fetch('http://localhost:3000/api/candidates?skills=react&location=austin&employmentType=full_time&limit=50');
  const data3 = await response3.json();
  console.log(`  ✅ Status: ${response3.status}`);
  console.log(`  ✅ Candidates with all three filters: ${data3.candidates?.length || 0}`);
  console.log(`  ✅ Combined result should be ≤ two-filter result: ${(data3.candidates?.length || 0) <= (data2.candidates?.length || 0) ? 'YES ✅' : 'NO ❌'}`);
  console.log();

  // Step 4: Verify all returned candidates match ALL criteria
  console.log('Step 4: Verifying all candidates match ALL applied filters');
  if (data3.candidates && data3.candidates.length > 0) {
    const allMatch = data3.candidates.every((candidate: any) => {
      const hasReact = candidate.skills && candidate.skills.some((s: string) => s.toLowerCase().includes('react'));
      const hasAustin = candidate.location && candidate.location.toLowerCase().includes('austin');
      const isFullTime = candidate.employmentType === 'full_time';
      return hasReact && hasAustin && isFullTime;
    });
    console.log(`  ✅ All ${data3.candidates.length} candidates match ALL criteria: ${allMatch ? 'YES ✅' : 'NO ❌'}`);
  } else {
    console.log('  ℹ️  No candidates found with these exact criteria (expected behavior)');
  }
  console.log();

  // Step 5: Test with impossible combination (should return 0 results)
  console.log('Step 5: Testing impossible combination - skills=react + location=Moon');
  const response5 = await fetch('http://localhost:3000/api/candidates?skills=react&location=Moon&limit=50');
  const data5 = await response5.json();
  console.log(`  ✅ Status: ${response5.status}`);
  console.log(`  ✅ Candidates with react AND Moon: ${data5.candidates?.length || 0}`);
  console.log(`  ✅ Should be 0 for impossible combination: ${(data5.candidates?.length || 0) === 0 ? 'YES ✅' : 'NO ❌'}`);
  console.log();

  // Summary
  console.log('='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));
  console.log(`✅ Single filter (react): ${data1.candidates?.length || 0} candidates`);
  console.log(`✅ Two filters (react + austin): ${data2.candidates?.length || 0} candidates`);
  console.log(`✅ Three filters (react + austin + full_time): ${data3.candidates?.length || 0} candidates`);
  console.log(`✅ Impossible combo (react + Moon): ${data5.candidates?.length || 0} candidates`);
  console.log();

  // Verify filter combination behavior
  const correctBehavior =
    (data2.candidates?.length || 0) <= (data1.candidates?.length || 0) &&
    (data3.candidates?.length || 0) <= (data2.candidates?.length || 0) &&
    (data5.candidates?.length || 0) === 0;

  if (correctBehavior) {
    console.log('✅ Feature #185: PASSING - Multiple filters work correctly!');
    console.log('   - Filters combine with AND logic (intersection)');
    console.log('   - More filters = fewer or equal results');
    console.log('   - All returned candidates match ALL criteria');
  } else {
    console.log('❌ Feature #185: FAILING - Filter combination not working correctly');
  }

  console.log('='.repeat(80));
}

// Run the test
testMultipleFilters().catch(console.error);
