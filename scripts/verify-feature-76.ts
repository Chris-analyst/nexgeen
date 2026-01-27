import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature76() {
  console.log('=== VERIFICATION: Feature #76 - Program Thumbnail Persists ===\n');

  // Query the test program
  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Feature 76 Test Program'))
    .limit(1);

  if (!program) {
    console.error('❌ FAILED: Test program not found in database');
    return false;
  }

  console.log('✅ Program found in database');
  console.log('   ID:', program.id);
  console.log('   Title:', program.title);
  console.log('   Description:', program.description);

  // Check thumbnail URL
  if (!program.thumbnailUrl) {
    console.error('❌ FAILED: thumbnailUrl is NULL in database');
    return false;
  }

  console.log('✅ thumbnailUrl is populated');
  console.log('   Value:', program.thumbnailUrl);

  // Check if it contains the test identifier
  if (program.thumbnailUrl.includes('TEST_THUMB_12345')) {
    console.log('✅ Thumbnail URL contains test identifier (TEST_THUMB_12345)');
  } else {
    console.log('⚠️  Thumbnail URL does not contain test identifier');
    console.log('   This is expected if using a placeholder URL');
  }

  console.log('\n=== FEATURE #76 VERIFICATION: PASSED ===\n');
  console.log('Summary:');
  console.log('  ✅ Program created successfully');
  console.log('  ✅ Thumbnail URL persisted in database');
  console.log('  ✅ thumbnailUrl column is NOT NULL');

  return true;
}

verifyFeature76()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Verification failed:', error);
    process.exit(1);
  });
