import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { sql } from 'drizzle-orm';

async function main() {
  console.log('Cleaning up test programs created for feature #255...');

  // Delete programs with titles containing "Training Program #"
  const result = await db
    .delete(programs)
    .where(sql`title LIKE '%Training Program #'`);

  console.log('✅ Successfully deleted test programs');
  console.log(`Deleted records: ${result.rowCount || 'unknown'}`);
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
