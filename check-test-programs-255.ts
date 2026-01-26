import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { sql } from 'drizzle-orm';

async function main() {
  console.log('Checking for test programs...\n');

  // Look for programs with "Training Program #" in title
  const testPrograms = await db.select().from(programs)
    .where(sql`title LIKE '%Training Program%'`);

  console.log(`Found ${testPrograms.length} test programs:`);
  testPrograms.slice(0, 10).forEach(p => {
    console.log(`- ${p.title}`);
  });

  if (testPrograms.length > 10) {
    console.log(`... and ${testPrograms.length - 10} more`);
  }

  // Try to delete them one by one
  console.log('\nDeleting test programs...');
  let deletedCount = 0;

  for (const program of testPrograms) {
    await db.delete(programs).where(sql`id = ${program.id}`);
    deletedCount++;
    if (deletedCount % 10 === 0) {
      console.log(`Deleted ${deletedCount}/${testPrograms.length}...`);
    }
  }

  console.log(`✅ Successfully deleted ${deletedCount} test programs`);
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
