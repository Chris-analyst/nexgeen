// Update FIRST candidate on page 1 with test experience data for Feature #305
import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq, desc } from 'drizzle-orm';

async function updateFirstCandidate() {
  // Get first candidate (ordered by creation date, newest first - matches API)
  const candidates = await db
    .select({ userId: candidateProfiles.userId, name: users.name })
    .from(candidateProfiles)
    .innerJoin(users, eq(candidateProfiles.userId, users.id))
    .orderBy(desc(users.createdAt))
    .limit(1);

  if (candidates.length === 0) {
    console.log('No candidates found');
    process.exit(1);
  }

  const userId = candidates[0].userId;
  const name = candidates[0].name;

  // Update with test experience data
  const result = await db
    .update(candidateProfiles)
    .set({
      experience: [
        {
          company: 'Tech Corp Inc.',
          role: 'Senior Software Engineer',
          duration: '3 years'
        },
        {
          company: 'StartupXYZ',
          role: 'Full Stack Developer',
          duration: '2 years'
        }
      ]
    })
    .where(eq(candidateProfiles.userId, userId))
    .returning();

  console.log('✓ Updated first candidate with experience data for Feature #305');
  console.log('Name:', name);
  console.log('User ID:', userId);
  console.log('Job Title to display:', result[0].experience[0].role);

  process.exit(0);
}

updateFirstCandidate().catch(console.error);
