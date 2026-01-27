import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkPrograms() {
  const allPrograms = await db.select().from(programs);
  const publishedPrograms = allPrograms.filter(p => p.isPublished);

  console.log('Total programs:', allPrograms.length);
  console.log('Published programs:', publishedPrograms.length);

  if (publishedPrograms.length > 0) {
    console.log('\nPublished program IDs:');
    publishedPrograms.forEach((p, i) => {
      console.log(`  ${i + 1}. ${p.id} - ${p.title}`);
    });
  } else {
    console.log('\nNo published programs found.');
    console.log('Creating a test published program for Feature #156 testing...');

    // Create a test published program
    const testProgram = await db.insert(programs).values({
      title: 'Feature 156 Test Program',
      description: 'Test program for verifying rapid navigation protection',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: true,
      isFeatured: false,
      whatsIncluded: ['Test feature 1', 'Test feature 2'],
      thumbnailUrl: null,
    }).returning();

    console.log('Created test program:', testProgram[0].id);
  }

  process.exit(0);
}

checkPrograms().catch(console.error);
