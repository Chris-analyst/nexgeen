import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { sql } from 'drizzle-orm';

async function main() {
  console.log('Checking current programs count...');

  const allPrograms = await db.select({ count: sql<number>`count(*)` }).from(programs);
  const publishedPrograms = await db.select({ count: sql<number>`count(*)` })
    .from(programs)
    .where(sql`is_published = true`);

  console.log(`Total programs in database: ${allPrograms[0].count}`);
  console.log(`Published programs: ${publishedPrograms[0].count}`);

  // Show a sample of existing programs
  const sample = await db.select().from(programs).limit(5);
  console.log('\nSample programs:');
  sample.forEach(p => {
    console.log(`- ${p.title} (published: ${p.isPublished})`);
  });
}

main()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
