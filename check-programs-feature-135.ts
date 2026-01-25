import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkPrograms() {
  const result = await db.select().from(programs).limit(5);
  console.log('Programs found:', result.length);
  result.forEach(p => {
    console.log(`- ${p.id}: ${p.title}`);
  });
}

checkPrograms().catch(console.error);
