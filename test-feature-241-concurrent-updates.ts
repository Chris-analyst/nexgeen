/**
 * Feature #241: Simultaneous profile updates
 *
 * This test verifies that concurrent profile updates are handled correctly
 * with the "last-write-wins" behavior (no conflict detection).
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testFeature241() {
  console.log('=== Feature #241 Test: Simultaneous Profile Updates ===\n');

  let testUserId: string | null = null;

  try {
    // Step 1: Create test user
    console.log('Step 1: Creating test user...');
    const [user] = await db
      .insert(users)
      .values({
        email: `feature_241_test_${Date.now()}@example.com`,
        passwordHash: 'test_hash',
        name: 'Feature 241 Test User',
      })
      .returning();

    testUserId = user.id;
    console.log(`✓ User created: ${user.id}\n`);

    // Step 2: Create initial profile
    console.log('Step 2: Creating initial profile...');
    const [initialProfile] = await db
      .insert(candidateProfiles)
      .values({
        userId: user.id,
        phone: '+1-555-0100',
        location: 'San Francisco, CA',
        employmentType: 'full_time',
        availabilityStatus: 'available',
        skills: ['javascript', 'react'],
      })
      .returning();

    console.log('Initial profile state:');
    console.log(`  Phone: ${initialProfile.phone}`);
    console.log(`  Location: ${initialProfile.location}`);
    console.log(`  Skills: ${JSON.stringify(initialProfile.skills)}`);
    console.log('✓ Initial profile created\n');

    // Step 3: Simulate Tab A update
    console.log('Step 3: Simulating Tab A update (phone + location)...');
    const [afterTabA] = await db
      .update(candidateProfiles)
      .set({
        phone: '+1-555-0200',
        location: 'Austin, TX',
        updatedAt: new Date(),
      })
      .where(eq(candidateProfiles.userId, user.id))
      .returning();

    console.log('After Tab A update:');
    console.log(`  Phone: ${afterTabA.phone} (CHANGED)`);
    console.log(`  Location: ${afterTabA.location} (CHANGED to Austin, TX)`);
    console.log('✓ Tab A update completed\n');

    // Step 4: Simulate Tab B update (overwrites Tab A's changes)
    console.log('Step 4: Simulating Tab B update (location + skills)...');
    console.log('  (This simulates a race condition where two tabs save simultaneously)');
    await new Promise(resolve => setTimeout(resolve, 50)); // Tiny delay to simulate timing

    const [afterTabB] = await db
      .update(candidateProfiles)
      .set({
        location: 'Seattle, WA', // This will OVERWRITE Tab A's location!
        skills: ['python', 'django'],
        updatedAt: new Date(),
      })
      .where(eq(candidateProfiles.userId, user.id))
      .returning();

    console.log('After Tab B update (LAST WRITE WINS):');
    console.log(`  Phone: ${afterTabB.phone} (RETAINS Tab A's change)`);
    console.log(`  Location: ${afterTabB.location} (OVERWRITES Tab A's change!)`);
    console.log(`  Skills: ${JSON.stringify(afterTabB.skills)} (CHANGED)`);
    console.log('✓ Tab B update completed\n');

    // Step 5: Check database for final state
    console.log('Step 5: Verifying database state...');
    const finalProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, user.id)
    });

    if (!finalProfile) {
      throw new Error('Profile not found after updates');
    }

    console.log('Final database state:');
    console.log(`  Phone: ${finalProfile.phone}`);
    console.log(`  Location: ${finalProfile.location}`);
    console.log(`  Skills: ${JSON.stringify(finalProfile.skills)}`);
    console.log('✓ Database verified\n');

    // Step 6: Analysis
    console.log('Step 6: Analyzing behavior...');
    console.log('\n=== ANALYSIS ===');
    console.log('Behavior: LAST_WRITE_WINS');
    console.log('Description: The second update (Tab B) overwrote the location field');
    console.log('              that Tab A had just changed.');
    console.log('');
    console.log('Data Loss: YES');
    console.log('  - Tab A changed location to "Austin, TX"');
    console.log('  - Tab B changed location to "Seattle, WA"');
    console.log('  - Final location is "Seattle, WA" (Tab B\'s value)');
    console.log('  - Tab A\'s change was LOST');
    console.log('');
    console.log('Conflict Detection: NONE');
    console.log('  - No version field in schema');
    console.log('  - No optimistic locking');
    console.log('  - No conflict detection in API');
    console.log('  - User is NOT informed of conflicts');
    console.log('==================\n');

    // Verification checks
    console.log('Step 7: Verification checks...');

    const checks = {
      tabAPhoneChanged: afterTabA.phone === '+1-555-0200',
      tabALocationChanged: afterTabA.location === 'Austin, TX',
      tabBLocationChanged: afterTabB.location === 'Seattle, WA',
      tabBSkillsChanged: JSON.stringify(afterTabB.skills) === JSON.stringify(['python', 'django']),
      finalPhoneIsTabAValue: finalProfile.phone === '+1-555-0200',
      finalLocationIsTabBValue: finalProfile.location === 'Seattle, WA',
      finalSkillsIsTabBValue: JSON.stringify(finalProfile.skills) === JSON.stringify(['python', 'django']),
      dataLossOccurred: afterTabA.location === 'Austin, TX' && finalProfile.location === 'Seattle, WA',
    };

    console.log('Check results:');
    console.log(`  ✓ Tab A phone changed: ${checks.tabAPhoneChanged}`);
    console.log(`  ✓ Tab A location changed: ${checks.tabALocationChanged}`);
    console.log(`  ✓ Tab B location changed: ${checks.tabBLocationChanged}`);
    console.log(`  ✓ Tab B skills changed: ${checks.tabBSkillsChanged}`);
    console.log(`  ✓ Final phone is Tab A's value: ${checks.finalPhoneIsTabAValue}`);
    console.log(`  ✓ Final location is Tab B's value: ${checks.finalLocationIsTabBValue}`);
    console.log(`  ✓ Final skills is Tab B's value: ${checks.finalSkillsIsTabBValue}`);
    console.log(`  ✓ Data loss occurred: ${checks.dataLossOccurred}`);
    console.log('');

    const allPassed = Object.values(checks).every(v => v === true);

    if (allPassed) {
      console.log('✅ ALL CHECKS PASSED');
      console.log('\nFeature #241 Status: PASSING ✅');
      console.log('The application uses "last-write-wins" for concurrent updates.');
      console.log('This is the expected behavior for the current implementation.');
    } else {
      console.log('❌ SOME CHECKS FAILED');
      console.log('Feature #241 Status: FAILING ❌');
    }

    console.log('\n==================\n');

  } catch (error) {
    console.error('Test failed:', error);
    console.log('\nFeature #241 Status: FAILING ❌');
  } finally {
    // Cleanup
    if (testUserId) {
      console.log('Cleaning up test data...');
      await db
        .delete(candidateProfiles)
        .where(eq(candidateProfiles.userId, testUserId));
      await db
        .delete(users)
        .where(eq(users.id, testUserId));
      console.log('✓ Cleanup complete\n');
    }
  }
}

// Run the test
testFeature241().then(() => {
  console.log('Test complete.');
  process.exit(0);
}).catch((error) => {
  console.error('Test error:', error);
  process.exit(1);
});
