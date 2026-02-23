import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function createTestPrograms() {
  // Get current count
  const allPrograms = await db.select().from(programs);
  const currentCount = allPrograms.length;

  console.log('Current programs:', currentCount);

  if (currentCount >= 100) {
    console.log('Already have 100+ programs. No need to create more.');
    process.exit(0);
  }

  const programsToCreate = 100 - currentCount;
  console.log(`Creating ${programsToCreate} programs to reach 100...`);

  const programsToInsert = [];

  for (let i = 0; i < programsToCreate; i++) {
    const programNum = currentCount + i + 1;
    programsToInsert.push({
      title: `Performance Test Program ${programNum}`,
      description: `Test program ${programNum} for Feature #255 performance testing with 100 programs`,
      selfPacedPrice: (99 + (programNum % 100)).toString(),
      instructorLedPrice: (199 + (programNum % 100)).toString(),
      type: (programNum % 2 === 0 ? 'self_paced' : 'instructor_led') as 'self_paced' | 'instructor_led' | 'both',
      isPublished: true,
      isFeatured: programNum <= 5, // First 5 are featured
      whatsIncluded: [
        `Feature ${programNum}A`,
        `Feature ${programNum}B`,
        `Feature ${programNum}C`
      ],
      thumbnailUrl: null,
    });
  }

  const created = await db.insert(programs).values(programsToInsert).returning();
  console.log(`Created ${created.length} programs`);

  // Verify final count
  const finalPrograms = await db.select().from(programs);
  console.log('\nFinal program count:', finalPrograms.length);

  process.exit(0);
}

createTestPrograms().catch(console.error);
