import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function checkProgram() {
  const programList = await db.select().from(programs).where(eq(programs.title, 'Feature 76 Test Program - Thumbnail Persistence'));

  if (programList.length === 0) {
    console.log('❌ Program not found in database');
    await pool.end();
    process.exit(1);
  }

  const program = programList[0];
  console.log('✅ Program found in database');
  console.log('ID:', program.id);
  console.log('Title:', program.title);
  console.log('Thumbnail URL:', program.thumbnailUrl);
  console.log('Description:', program.description?.substring(0, 50) + '...');

  if (program.thumbnailUrl && program.thumbnailUrl.includes('TEST_THUMB_12345.jpg')) {
    console.log('\n✅ SUCCESS: Thumbnail URL is populated correctly in database!');
    console.log('✅ Feature #76 verification: PASSING');
  } else {
    console.log('\n❌ FAILURE: Thumbnail URL not populated correctly');
    console.log('Expected: Contains TEST_THUMB_12345.jpg');
    console.log('Actual:', program.thumbnailUrl);
  }

  await pool.end();
}

checkProgram();
