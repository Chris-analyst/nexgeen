import { db } from './lib/db/drizzle';
import { applications } from './lib/db/schema';

async function testDuplicate() {
  console.log('Testing unique constraint...\n');

  // Try to insert duplicate application
  try {
    await db.insert(applications).values({
      userId: '032fd499-35cd-4f60-8de1-d2bb337d1b6e',
      cohortId: 'f50b3e00-1b3a-4e89-813c-39578bbcbd0b',
      status: 'pending',
      appliedAt: new Date(),
    });
    console.log('❌ ERROR: Duplicate inserted successfully - constraint NOT working!');
    process.exit(1);
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('✅ SUCCESS: Unique constraint is working!');
      console.log('   Error code:', error.code);
      console.log('   Constraint prevented duplicate application');
      process.exit(0);
    } else {
      console.log('⚠ Different error:', error.code, error.message);
      process.exit(1);
    }
  }
}

testDuplicate();
