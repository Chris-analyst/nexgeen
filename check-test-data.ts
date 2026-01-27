import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function check() {
  const progs = await db.select().from(programs);
  console.log('Total programs:', progs.length);
  console.log('Test programs:', progs.filter(p => p.title.includes('FEATURE_158')).map(p => ({ id: p.id, title: p.title })));
  process.exit(0);
}

check().catch(console.error);
