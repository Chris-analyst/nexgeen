import { db } from './lib/db/drizzle';
import { users, candidateProfiles, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyCurrentBehavior() {
  console.log('='.repeat(80));
  console.log('FEATURE #235: Date sorting handles timezone boundaries');
  console.log('STEP 1: Verify current behavior');
  console.log('='.repeat(80));

  // Check candidates without sorting
  console.log('\n1. Testing candidates query (CURRENT - NO SORTING):');
  const candidatesWithoutSort = await db
    .select({
      id: users.id,
      name: users.name,
      createdAt: users.createdAt,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(5);

  console.log(`Total candidates fetched: ${candidatesWithoutSort.length}`);
  console.log('\nCandidates (no explicit sorting):');
  candidatesWithoutSort.forEach((c, i) => {
    console.log(`  ${i + 1}. ${c.name} - Created: ${c.createdAt.toISOString()}`);
  });

  // Check programs without sorting
  console.log('\n2. Testing programs query (CURRENT - NO SORTING):');
  const programsWithoutSort = await db.query.programs.findMany({
    limit: 5,
  });

  console.log(`Total programs fetched: ${programsWithoutSort.length}`);
  console.log('\nPrograms (no explicit sorting):');
  programsWithoutSort.forEach((p, i) => {
    console.log(`  ${i + 1}. ${p.title} - Created: ${p.createdAt.toISOString()}`);
  });

  console.log('\n' + '='.repeat(80));
  console.log('ANALYSIS:');
  console.log('- Candidates API: No explicit sorting (needs DESC createdAt)');
  console.log('- Programs API: No explicit sorting (needs DESC createdAt)');
  console.log('- Both need to sort by createdAt DESC (newest first)');
  console.log('='.repeat(80));

  process.exit(0);
}

verifyCurrentBehavior().catch(console.error);
