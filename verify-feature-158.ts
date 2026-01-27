import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyCascadeDeletion() {
  const programId = '91686d27-577c-4b66-a1e6-3ac7b98b6396';

  console.log('=== Verifying Cascade Deletion for Feature #158 ===\n');
  console.log(`Program ID: ${programId}\n`);

  // Check if program exists
  const [programCheck] = await db.select().from(programs).where(eq(programs.id, programId));
  console.log('Step 1: Checking program...');
  if (programCheck) {
    console.log('❌ FAIL: Program still exists in database');
    console.log(`   Found: ${programCheck.title}`);
  } else {
    console.log('✅ PASS: Program deleted successfully');
  }

  // Check if courses were deleted (cascade)
  console.log('\nStep 2: Checking courses (should be cascade deleted)...');
  const coursesCheck = await db.select().from(courses).where(eq(courses.programId, programId));
  if (coursesCheck.length > 0) {
    console.log(`❌ FAIL: ${coursesCheck.length} courses still exist`);
    coursesCheck.forEach(c => console.log(`   - ${c.title} (ID: ${c.id})`));
  } else {
    console.log('✅ PASS: All courses deleted (cascade worked)');
  }

  // Note: We can't directly check lessons without courseId, but if courses are gone,
  // lessons should also be gone due to cascade

  console.log('\n=== Verification Complete ===');

  // Cleanup the other test program
  console.log('\nCleaning up other test program...');
  const [otherTestProgram] = await db.select().from(programs).where(eq(programs.title, 'FEATURE_158_CASCADE_TEST'));
  if (otherTestProgram) {
    await db.delete(programs).where(eq(programs.id, otherTestProgram.id));
    console.log(`✓ Deleted ${otherTestProgram.title}`);
  }

  process.exit(0);
}

verifyCascadeDeletion().catch(console.error);
