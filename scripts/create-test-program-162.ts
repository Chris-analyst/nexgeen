import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function createTestProgram() {
  const testProgram = await db.insert(programs).values({
    title: 'TEST_DELETE_162 - Test Program for Feature 162',
    description: 'This program will be deleted to test statistics update',
    type: 'self_paced',
    isPublished: true,
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
  }).returning();

  console.log('✓ Created test program:', testProgram[0].title);
  console.log('  Program ID:', testProgram[0].id);
  return testProgram[0];
}

createTestProgram().catch(console.error);
