import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkProgramId() {
  try {
    const programList = await db.select().from(programs).limit(5);

    console.log('Programs found:', programList.length);
    console.log('Sample programs:');
    programList.forEach(p => {
      console.log(`- ID: ${p.id}, Title: ${p.title}, Slug: ${p.slug}`);
    });

    if (programList.length > 0) {
      console.log('\n✅ First program ID:', programList[0].id);
      console.log('✅ Test URL:', `http://localhost:3000/programs/${programList[0].id}`);
    }
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkProgramId();
