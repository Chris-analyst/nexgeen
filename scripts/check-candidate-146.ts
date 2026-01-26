import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkCandidate() {
  const candidateId = '7a507668-2321-4d89-a633-3deff17b2383';

  try {
    const candidate = await db.select()
      .from(candidateProfiles)
      .leftJoin(users, eq(candidateProfiles.userId, users.id))
      .where(eq(candidateProfiles.id, candidateId));

    if (candidate.length > 0) {
      console.log('✅ Candidate exists in database:');
      console.log('   Result:', JSON.stringify(candidate, null, 2));
    } else {
      console.log('❌ Candidate not found in database');
    }
  } catch (error) {
    console.error('❌ Error checking candidate:', error);
  } finally {
    process.exit(0);
  }
}

checkCandidate();
