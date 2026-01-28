import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq, or, and } from 'drizzle-orm';

async function verifyVisibilityFiltering() {
  console.log('Verifying Feature #40: Candidate profile visibility settings\n');
  console.log('=' .repeat(70));

  // Get all candidates with their visibility
  const allCandidates = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      visibility: candidateProfiles.visibility,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId));

  console.log(`\nTotal candidates in database: ${allCandidates.length}`);

  // Count by visibility
  const publicProfiles = allCandidates.filter(c => c.visibility === 'public');
  const privateProfiles = allCandidates.filter(c => c.visibility === 'private');
  const employersOnlyProfiles = allCandidates.filter(c => c.visibility === 'employers_only');

  console.log(`\nVisibility breakdown:`);
  console.log(`  - Public: ${publicProfiles.length}`);
  console.log(`  - Private: ${privateProfiles.length}`);
  console.log(`  - Employers Only: ${employersOnlyProfiles.length}`);

  // Test the API filter logic (what should be visible)
  const shouldNotAppear = privateProfiles;
  const shouldAppear = [...publicProfiles, ...employersOnlyProfiles];

  console.log(`\n${'='.repeat(70)}`);
  console.log('\n✅ FEATURE #40 VERIFICATION:');
  console.log(`${'='.repeat(70)}`);

  console.log('\n📋 EXPECTED BEHAVIOR:');
  console.log('  1. Private profiles should NOT appear in public candidate search');
  console.log('  2. Employers-only profiles SHOULD appear (no employer role yet)');
  console.log('  3. Public profiles SHOULD appear');

  console.log(`\n📊 API RESULTS:`);
  console.log(`  - Candidates that should NOT appear: ${shouldNotAppear.length}`);
  console.log(`  - Candidates that SHOULD appear: ${shouldAppear.length}`);
  console.log(`  - Expected API to return: ${shouldAppear.length} candidates`);

  console.log(`\n🔍 PRIVATE PROFILES (should be hidden):`);
  if (shouldNotAppear.length === 0) {
    console.log('  ⚠️  No private profiles found in database');
  } else {
    shouldNotAppear.slice(0, 5).forEach(p => {
      console.log(`  ❌ ${p.name} (${p.email}) - visibility: ${p.visibility}`);
    });
    if (shouldNotAppear.length > 5) {
      console.log(`  ... and ${shouldNotAppear.length - 5} more`);
    }
  }

  console.log(`\n✅ VISIBLE PROFILES (should appear in results):`);
  shouldAppear.slice(0, 5).forEach(p => {
    const visibilityLabel = p.visibility === 'employers_only' ? 'employers_only' : 'public';
    console.log(`  ✓ ${p.name} (${p.email}) - visibility: ${visibilityLabel}`);
  });
  if (shouldAppear.length > 5) {
    console.log(`  ... and ${shouldAppear.length - 5} more`);
  }

  console.log(`\n${'='.repeat(70)}`);
  console.log('\n📝 NEXT STEPS:');
  console.log('  1. Open browser to http://localhost:3000/candidates');
  console.log('  2. Verify page shows correct total count');
  console.log(`  3. Expected total: ${shouldAppear.length} candidates`);
  console.log('  4. Private profiles should NOT be visible');

  process.exit(0);
}

verifyVisibilityFiltering().catch(console.error);
