// Add test experience data for Feature #305 verification
import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq, sql } from 'drizzle-orm';

async function addTestExperience() {
  // Get first candidate user ID
  const candidates = await db
    .select({ userId: candidateProfiles.userId })
    .from(candidateProfiles)
    .limit(1);

  if (candidates.length === 0) {
    console.log('No candidates found');
    process.exit(1);
  }

  const userId = candidates[0].userId;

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

  console.log('✓ Added test experience data for Feature #305');
  console.log('User ID:', userId);
  console.log('Role to display:', result[0].experience[0].role);

  process.exit(0);
}

addTestExperience().catch(console.error);
