import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkThumbnails() {
  const programList = await db.select().from(programs);

  console.log('Programs in database:');
  programList.forEach((program) => {
    console.log(`- ${program.title}`);
    console.log(`  Thumbnail: ${program.thumbnailUrl}`);
    console.log(`  Published: ${program.isPublished}`);
    console.log('');
  });

  process.exit(0);
}

checkThumbnails().catch(console.error);
