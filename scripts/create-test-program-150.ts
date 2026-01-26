import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { randomUUID } from 'crypto';

async function createTestProgram() {
  const testProgram = {
    id: randomUUID(),
    title: `Double-Click Test Program - ${Date.now()}`,
    description: 'This program tests double-click prevention on delete button.',
    thumbnailUrl: '',
    selfPacedPrice: '99.99',
    instructorLedPrice: '199.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
    whatsIncluded: [],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const [created] = await db.insert(programs).values(testProgram).returning();
  console.log('Created test program:', created.title);
  console.log('Program ID:', created.id);
  return created;
}

createTestProgram().catch(console.error);
