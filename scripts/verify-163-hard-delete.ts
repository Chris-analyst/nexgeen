import { db } from './lib/db/drizzle.js';
import { programs } from './lib/db/schema.js';
import { eq, like, or } from 'drizzle-orm';

async function verifyHardDelete() {
  const testPattern = '%FEATURE_163_REGRESSION_TEST%';

  console.log('Step 1: Searching for deleted program in database...');
  console.log('Pattern:', testPattern);

  const deletedProgram = await db.select()
    .from(programs)
    .where(like(programs.title, testPattern));

  console.log('\nStep 2: Checking results...');
  if (deletedProgram.length === 0) {
    console.log('✅ Program NOT found in database');
    console.log('✅ CONFIRMED: Hard delete (program completely removed)');
  } else {
    console.log('❌ Program still exists in database');
    console.log('Programs found:', deletedProgram.length);
    deletedProgram.forEach(p => {
      console.log('  -', p.title, '(deletedAt:', p.deletedAt || 'null', ')');
    });
  }

  // Check if programs table has deletedAt column (soft delete support)
  console.log('\nStep 3: Checking database schema...');
  const allColumns = Object.keys(programs);
  const hasDeletedAt = allColumns.includes('deletedAt');

  if (hasDeletedAt) {
    console.log('ℹ️  Programs table has deletedAt column (supports soft delete)');
  } else {
    console.log('ℹ️  Programs table does NOT have deletedAt column (hard delete only)');
  }

  console.log('\nConclusion:');
  if (deletedProgram.length === 0 && !hasDeletedAt) {
    console.log('✅ Feature #163 VERIFIED: Programs use HARD DELETE');
    console.log('   - No deletedAt column in schema');
    console.log('   - Program completely removed from database');
  } else if (deletedProgram.length === 0 && hasDeletedAt) {
    console.log('⚠️  Programs table supports soft delete (has deletedAt column)');
    console.log('✅ But this program was hard deleted');
  } else {
    console.log('❌ Program still exists - possible soft delete or deletion failed');
  }
}

verifyHardDelete();
