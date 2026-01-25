import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkPrograms() {
  const result = await db.select().from(programs).limit(5);
  console.log('Available programs:');
  result.forEach(p => {
    console.log(`- ${p.title} (ID: ${p.id})`);
  });
}

checkPrograms().catch(console.error);
