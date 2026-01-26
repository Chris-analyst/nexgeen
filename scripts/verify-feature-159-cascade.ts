import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_EMAIL = process.env.TEST_EMAIL || '';
const USER_ID = process.env.USER_ID || '';
const PROFILE_ID = process.env.PROFILE_ID || '';

async function verifyCascade() {
  console.log('=== Feature #159: Post-Delete Verification ===\n');

  if (!TEST_EMAIL || !USER_ID || !PROFILE_ID) {
    console.error('Missing test data. Pass TEST_EMAIL, USER_ID, and PROFILE_ID as env vars');
    process.exit(1);
  }

  console.log(`Test Email: ${TEST_EMAIL}`);
  console.log(`User ID: ${USER_ID}`);
  console.log(`Profile ID: ${PROFILE_ID}\n`);

  // Check if user exists
  console.log('Step 1: Checking if user was deleted');
  const [userCheck] = await db.select().from(users).where(eq(users.id, USER_ID));

  if (!userCheck) {
    console.log('✅ User successfully deleted from database');
  } else {
    console.log('❌ User still exists in database');
    console.log(`   deletedAt: ${userCheck.deletedAt}`);
    console.log(`   email: ${userCheck.email}`);
  }

  // Check if profile was cascade deleted
  console.log('\nStep 2: Checking if candidate profile was cascade deleted');
  const [profileCheck] = await db.select().from(candidateProfiles).where(eq(candidateProfiles.userId, USER_ID));

  if (!profileCheck) {
    console.log('✅ Candidate profile successfully cascade deleted');
    console.log('✅ Feature #159 VERIFIED: User deletion cascades to candidate profile');
  } else {
    console.log('❌ Candidate profile still exists in database');
    console.log(`   Profile ID: ${profileCheck.id}`);
    console.log('❌ Feature #159 FAILED: Cascade did not work');
  }

  // Count any remaining profiles for this user
  console.log('\nStep 3: Final verification');
  const allProfiles = await db.select().from(candidateProfiles).where(eq(candidateProfiles.userId, USER_ID));

  if (allProfiles.length === 0) {
    console.log('✅ CONFIRMED: Zero candidate profiles found for deleted user');
  } else {
    console.log(`❌ FOUND ${allProfiles.length} candidate profile(s) for deleted user`);
  }

  console.log('\n=== Verification Complete ===');
}

verifyCascade().catch(console.error);
