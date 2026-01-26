import { db } from '../lib/db/drizzle';
import { programs } from '../lib/db/schema';

async function createTestProgram() {
  const timestamp = Date.now();
  const [newProgram] = await db
    .insert(programs)
    .values({
      title: `FEATURE_270_TEST_PROGRAM_${timestamp}`,
      description: 'This is a test program for Feature #270 admin action logging verification',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: false,
    })
    .returning();

  console.log('Created test program:');
  console.log(`  ID: ${newProgram.id}`);
  console.log(`  Title: ${newProgram.title}`);
  console.log('\nYou can now delete this program via the admin UI at:');
  console.log(`  http://localhost:3000/admin/programs`);
  console.log('\nLook for the program with title:');
  console.log(`  ${newProgram.title}`);

  process.exit(0);
}

createTestProgram().catch(console.error);
