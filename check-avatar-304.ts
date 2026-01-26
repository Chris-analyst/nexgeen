import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAvatars() {
  // Check if any candidates have avatar URLs
  const candidatesWithAvatars = await db
    .select({
      id: users.id,
      name: users.name,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .limit(10);

  console.log('\n=== Candidates and Avatar Status ===');
  candidatesWithAvatars.forEach((c) => {
    console.log(`${c.name}: ${c.avatarUrl ? 'HAS AVATAR' : 'NO AVATAR (default silhouette)'}`);
    if (c.avatarUrl) {
      console.log(`  Avatar URL: ${c.avatarUrl}`);
    }
  });

  process.exit(0);
}

checkAvatars().catch(console.error);
