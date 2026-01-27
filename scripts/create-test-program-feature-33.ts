import { db } from '../lib/db/drizzle';
import { programs } from '../lib/db/schema';

async function createTestProgram() {
  console.log('Creating test program for Feature #33 verification...');

  // Check if test program already exists
  const allPrograms = await db.select().from(programs);
  const existing = allPrograms.find((p) => p.title.includes('Feature 33 Test Program'));

  if (existing) {
    console.log('Test program already exists:', existing.id);
    console.log('Title:', existing.title);
    return existing;
  }

  // Create test program
  const [newProgram] = await db
    .insert(programs)
    .values({
      title: 'Feature 33 Test Program - DELETE CONFIRMATION',
      description: 'This is a test program to verify admin delete confirmation dialogs work correctly.',
      type: 'self_paced',
      selfPacedPrice: 99,
      instructorLedPrice: 199,
      isPublished: true,
      isFeatured: false,
      whatsIncluded: {
        items: ['Video lessons', 'Practice exercises', 'Certificate']
      }
    })
    .returning();

  console.log('✓ Test program created successfully');
  console.log('  ID:', newProgram.id);
  console.log('  Title:', newProgram.title);

  return newProgram;
}

createTestProgram()
  .then(() => {
    console.log('\n✓ Setup complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('✗ Error:', error);
    process.exit(1);
  });
