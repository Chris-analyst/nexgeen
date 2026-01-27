import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';

const query = postgres(process.env.POSTGRES_URL!);
const db = drizzle(query, { schema });

async function checkVisibility() {
  console.log('Checking visibility field in candidate_profiles...\n');

  // Check if visibility column exists and has data
  const profiles = await db.query.candidateProfiles.findMany({
    columns: {
      id: true,
      userId: true,
      visibility: true,
    },
    with: {
      user: {
        columns: {
          name: true,
          email: true,
        },
      },
    },
  });

  console.log(`Found ${profiles.length} candidate profiles\n`);

  // Count by visibility
  const visibilityCounts = {
    public: 0,
    private: 0,
    employers_only: 0,
  };

  profiles.forEach((profile) => {
    visibilityCounts[profile.visibility as keyof typeof visibilityCounts]++;
    console.log(`- ${profile.user?.name || profile.user?.email}: ${profile.visibility}`);
  });

  console.log('\nVisibility counts:');
  console.log(`- Public: ${visibilityCounts.public}`);
  console.log(`- Private: ${visibilityCounts.private}`);
  console.log(`- Employers Only: ${visibilityCounts.employers_only}`);

  await query.end();
}

checkVisibility().catch(console.error);
