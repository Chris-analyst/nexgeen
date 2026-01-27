import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const testCandidate = await db
    .select({
      userId: users.id,
      userEmail: users.email,
      userRole: users.role,
      profileId: candidateProfiles.id,
      resumeUrl: candidateProfiles.resumeUrl,
      phone: candidateProfiles.phone,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .where(eq(users.email, 'candidate-feature-38-1769525237577@example.com'))
    .limit(1);

  console.log('Test Candidate:');
  console.log(JSON.stringify(testCandidate, null, 2));

  const testAdmin = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(eq(users.email, 'admin-test-feature-38@example.com'))
    .limit(1);

  console.log('\nTest Admin:');
  console.log(JSON.stringify(testAdmin, null, 2));
}

main().catch(console.error);
