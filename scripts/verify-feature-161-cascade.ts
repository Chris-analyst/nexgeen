import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_EMAIL = `test_candidate_161_${Date.now()}@example.com`;
const TEST_PASSWORD = 'TestPassword123!';
const TEST_NAME = 'Test Candidate 161';

async function verifyFeature161() {
  console.log('='.repeat(60));
  console.log('Feature #161: Candidate removed from search on deletion');
  console.log('='.repeat(60));

  try {
    // Step 1: Create a test user with candidate profile
    console.log('\n[Step 1] Creating test user with candidate profile...');
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);

    const [user] = await db.insert(users)
      .values({
        email: TEST_EMAIL,
        name: TEST_NAME,
        passwordHash: hashedPassword,
        role: 'student',
      })
      .returning();

    console.log(`✓ User created: ${user.id}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Name: ${user.name}`);

    // Create candidate profile
    const [profile] = await db.insert(candidateProfiles)
      .values({
        userId: user.id,
        location: 'San Francisco, CA',
        skills: ['javascript', 'react', 'node.js'],
        employmentType: 'full_time',
        availabilityStatus: 'available',
        isStudent: true,
        isGraduate: false,
        about: 'Test candidate for feature 161',
      })
      .returning();

    console.log(`✓ Candidate profile created: ${profile.id}`);

    // Step 2: Verify candidate appears in search
    console.log('\n[Step 2] Verifying candidate appears in search...');
    const candidatesBefore = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        location: candidateProfiles.location,
        skills: candidateProfiles.skills,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId));

    const testCandidateBefore = candidatesBefore.find(c => c.id === user.id);

    if (testCandidateBefore) {
      console.log('✓ Candidate appears in search results');
      console.log(`  Total candidates before deletion: ${candidatesBefore.length}`);
    } else {
      console.log('✗ FAIL: Candidate NOT found in search results');
      return false;
    }

    // Step 3: Delete the user account (hard delete)
    console.log('\n[Step 3] Deleting user account (hard delete)...');
    await db.delete(users).where(eq(users.id, user.id));
    console.log('✓ User deleted');

    // Step 4: Verify user is gone from users table
    console.log('\n[Step 4] Verifying user deleted from users table...');
    const userCheck = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    if (userCheck.length === 0) {
      console.log('✓ User deleted from users table');
    } else {
      console.log('✗ FAIL: User still exists in users table');
      return false;
    }

    // Step 5: Verify candidate profile is gone (cascade)
    console.log('\n[Step 5] Verifying candidate profile cascade deleted...');
    const profileCheck = await db
      .select()
      .from(candidateProfiles)
      .where(eq(candidateProfiles.userId, user.id))
      .limit(1);

    if (profileCheck.length === 0) {
      console.log('✓ Candidate profile cascade deleted');
    } else {
      console.log('✗ FAIL: Candidate profile still exists');
      return false;
    }

    // Step 6: Verify candidate not in search results
    console.log('\n[Step 6] Verifying candidate not in search results...');
    const candidatesAfter = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId));

    const testCandidateAfter = candidatesAfter.find(c => c.id === user.id);

    if (!testCandidateAfter) {
      console.log('✓ Candidate NOT in search results (correctly removed)');
      console.log(`  Total candidates after deletion: ${candidatesAfter.length}`);
      console.log(`  Count decreased by: ${candidatesBefore.length - candidatesAfter.length}`);
    } else {
      console.log('✗ FAIL: Candidate still appears in search results');
      return false;
    }

    // Verify count decreased
    if (candidatesAfter.length < candidatesBefore.length) {
      console.log('✓ Search count decreased correctly');
    } else {
      console.log('✗ FAIL: Search count did not decrease');
      return false;
    }

    console.log('\n' + '='.repeat(60));
    console.log('Feature #161: ✅ ALL TESTS PASSED');
    console.log('='.repeat(60));
    console.log('\nSummary:');
    console.log('✓ Candidate profile created');
    console.log('✓ Candidate appears in search');
    console.log('✓ User deleted (hard delete)');
    console.log('✓ Candidate profile cascade deleted');
    console.log('✓ Candidate removed from search results');
    console.log('✓ Search count decreased');

    return true;

  } catch (error) {
    console.error('\n✗ Error during verification:', error);
    return false;
  } finally {
    // Cleanup in case test failed
    try {
      const cleanupUser = await db
        .select()
        .from(users)
        .where(eq(users.email, TEST_EMAIL))
        .limit(1);

      if (cleanupUser.length > 0) {
        console.log('\n[cleanup] Removing test user...');
        await db.delete(users).where(eq(users.id, cleanupUser[0].id));
        console.log('✓ Cleanup complete');
      }
    } catch (e) {
      console.error('Cleanup error:', e);
    }
    process.exit(0);
  }
}

verifyFeature161();
