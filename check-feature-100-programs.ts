import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkPrograms() {
  const programList = await db.select().from(programs).where(eq(programs.isPublished, true));
  console.log('Published programs:', programList.length);
  if (programList.length > 0) {
    const p = programList[0];
    console.log('First program:');
    console.log('  ID:', p.id);
    console.log('  Title:', p.title);
    console.log('  Self-Paced Price:', p.selfPacedPrice);
    console.log('  Type:', p.type);
  }
  process.exit(0);
}

checkPrograms().catch(console.error);
