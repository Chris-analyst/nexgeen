import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function createTestProgram() {
  const [program] = await db
    .insert(programs)
    .values({
      title: `FEATURE_163_TEST_PROGRAM_${Date.now()}`,
      description: 'Test program for Feature #163 - Soft delete vs hard delete verification',
      type: 'self_paced',
      isPublished: true,
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      isFeatured: false,
    })
    .returning();

  console.log('Test program created:');
  console.log('ID:', program.id);
  console.log('Title:', program.title);
  console.log('');
  console.log('This program will be deleted to verify hard delete behavior.');
}

createTestProgram().then(() => process.exit(0));
