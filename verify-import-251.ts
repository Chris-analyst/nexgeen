import { db } from './lib/db/drizzle.js';
import { programs } from './lib/db/schema.js';
import { desc } from 'drizzle-orm';

async function verifyImport() {
  console.log('Checking for recently imported programs...\n');

  // Get the most recent programs
  const recentPrograms = await db
    .select({
      id: programs.id,
      title: programs.title,
      description: programs.description,
      type: programs.type,
      selfPacedPrice: programs.selfPacedPrice,
      instructorLedPrice: programs.instructorLedPrice,
      isPublished: programs.isPublished,
      createdAt: programs.createdAt
    })
    .from(programs)
    .orderBy(desc(programs.createdAt))
    .limit(5);

  console.log('Most recent 5 programs:');
  console.log('========================');

  for (const program of recentPrograms) {
    console.log(`\nTitle: ${program.title}`);
    console.log(`Description: ${program.description}`);
    console.log(`Type: ${program.type}`);
    console.log(`Self-Paced Price: $${program.selfPacedPrice}`);
    console.log(`Instructor-Led Price: $${program.instructorLedPrice}`);
    console.log(`Published: ${program.isPublished}`);
    console.log(`Created: ${program.createdAt}`);
    console.log('---');
  }

  // Check specifically for our test programs
  const testPrograms = recentPrograms.filter(p =>
    p.title === 'Test Program A' || p.title === 'Test Program B'
  );

  console.log(`\n✅ Found ${testPrograms.length} test programs from CSV import`);

  if (testPrograms.length === 2) {
    console.log('\n🎉 SUCCESS! CSV import feature is working correctly!');
    console.log('   Both "Test Program A" and "Test Program B" were imported.');
  } else {
    console.log('\n⚠️  Warning: Expected 2 test programs, found', testPrograms.length);
  }

  process.exit(0);
}

verifyImport().catch(console.error);
