import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function getProgram() {
  const result = await db.select({ id: programs.id, title: programs.title }).from(programs).limit(1);
  console.log('Program:', JSON.stringify(result, null, 2));
}

getProgram().catch(console.error);
