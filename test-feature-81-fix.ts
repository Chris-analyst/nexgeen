/**
 * Test Feature #81 fix - Create a test program
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

const timestamp = Date.now();
const programName = `TEST_81_FIX_${timestamp}`;

async function createTestProgram() {
  console.log('Creating test program for Feature #81 fix verification...');

  const newProgram = await db.insert(programs).values({
    name: programName,
    title: programName,
    description: `Test program for Feature #81 fix verification - data refresh after create/delete. Timestamp: ${timestamp}`,
    thumbnailUrl: 'https://placehold.co/600x400/001A33/F8FF00?text=Test+Program',
    selfPacedPrice: 99.99,
    instructorLedPrice: 199.99,
    type: 'both',
    published: true,
    isFeatured: false,
    whatsIncluded: {
      items: [
        'Test Course 1',
        'Test Course 2',
        'Test Certificate'
      ]
    }
  }).returning();

  const program = newProgram[0];

  console.log('\n✅ Test program created successfully!');
  console.log('\nProgram Details:');
  console.log(`  ID: ${program.id}`);
  console.log(`  Name: ${program.name}`);
  console.log(`  Title: ${program.title}`);
  console.log(`  Published: ${program.published}`);
  console.log(`  Timestamp: ${timestamp}`);

  return program;
}

createTestProgram();
