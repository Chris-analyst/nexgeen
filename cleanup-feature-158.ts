import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  console.log('=== Cleaning up Feature 158 test data ===\n');

  // Find the test program
  const testPrograms = await db.select().from(programs).where(eq(programs.title, 'FEATURE_158_REGRESSION_TEST'));

  if (testPrograms.length === 0) {
    console.log('No test programs found. Nothing to clean up.');
    process.exit(0);
  }

  for (const program of testPrograms) {
    console.log(`Found test program: ${program.title} (ID: ${program.id})`);

    // Delete the program (cascade should handle courses and lessons)
    await db.delete(programs).where(eq(programs.id, program.id));
    console.log(`✓ Deleted program ${program.id}`);
  }

  console.log('\n=== Cleanup complete ===');
  process.exit(0);
}

cleanup().catch(console.error);
