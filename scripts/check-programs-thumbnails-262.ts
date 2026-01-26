import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';

async function checkPrograms() {
  const programList = await db.select().from(programs);
  console.log(`Total programs: ${programList.length}`);

  programList.forEach((p, idx) => {
    console.log(`\n${idx + 1}. ${p.title}`);
    console.log(`   Thumbnail: ${p.thumbnailUrl || 'None'}`);
    console.log(`   Published: ${p.isPublished}`);
  });
}

checkPrograms().catch(console.error);
