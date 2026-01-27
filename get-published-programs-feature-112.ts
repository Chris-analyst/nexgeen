import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getPublishedPrograms() {
  const publishedPrograms = await db
    .select({
      id: programs.id,
      title: programs.title,
      selfPacedPrice: programs.selfPacedPrice,
      instructorLedPrice: programs.instructorLedPrice,
      type: programs.type,
    })
    .from(programs)
    .where(eq(programs.isPublished, true))
    .limit(5);

  console.log('Published Programs:');
  publishedPrograms.forEach((p, i) => {
    console.log(`\n${i + 1}. ${p.title}`);
    console.log(`   ID: ${p.id}`);
    console.log(`   Type: ${p.type}`);
    console.log(`   Self-Paced: $${p.selfPacedPrice}`);
    console.log(`   Instructor-Led: $${p.instructorLedPrice}`);
  });
}

getPublishedPrograms();
