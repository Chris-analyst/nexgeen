/**
 * Create test program directly in database for Feature #81 testing
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function createTestProgram() {
  const testProgram = {
    title: 'TEST_81_PROGRAM_1737968400',
    description: 'Test program for Feature #81 verification - data refresh after create/delete. This program should appear after refresh and be removed after delete.',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true, // Important: must be published to appear on public page
    isFeatured: false,
    thumbnailUrl: null,
    whatsIncluded: [],
    discountPercentage: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  console.log('Creating test program in database...');
  console.log(`Title: ${testProgram.title}`);
  console.log(`Published: ${testProgram.isPublished}`);

  const [newProgram] = await db.insert(programs).values(testProgram).returning();

  console.log('\n✅ Test program created successfully!');
  console.log(`  ID: ${newProgram.id}`);
  console.log(`  Title: ${newProgram.title}`);
  console.log(`  Published: ${newProgram.isPublished}`);
}

createTestProgram();
