import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testCascade() {
  console.log('=== Feature #159: User Deletion Cascade Test ===\n');

  // Step 1: Create test user
  const testEmail = `test-cascade-159-${Date.now()}@example.com`;
  console.log(`Step 1: Creating test user with email: ${testEmail}`);

  const [newUser] = await db.insert(users).values({
    email: testEmail,
    passwordHash: 'test-hash',
    name: 'Test User 159',
    role: 'student'
  }).returning();

  console.log(`✅ User created with ID: ${newUser.id}`);

  // Step 2: Create candidate profile for this user
  console.log('\nStep 2: Creating candidate profile');
  const [newProfile] = await db.insert(candidateProfiles).values({
    userId: newUser.id!,
    skills: ['test-skill'],
    phone: '555-1599',
    location: 'Test City',
    employmentType: 'open_to_all',
    availabilityStatus: 'available'
  }).returning();

  console.log(`✅ Candidate profile created with ID: ${newProfile.id}`);

  // Step 3: Verify both exist
  console.log('\nStep 3: Verifying records exist');
  const [userCheck] = await db.select().from(users).where(eq(users.id, newUser.id!));
  const [profileCheck] = await db.select().from(candidateProfiles).where(eq(candidateProfiles.userId, newUser.id!));

  console.log(`✅ User exists: ${!!userCheck} (deletedAt: ${userCheck?.deletedAt})`);
  console.log(`✅ Profile exists: ${!!profileCheck}`);

  // Step 4: Test current soft delete behavior
  console.log('\nStep 4: Testing current soft delete behavior');
  console.log('Current implementation uses SOFT DELETE (sets deletedAt, modifies email)');

  // Simulate what deleteAccount action does
  await db.update(users)
    .set({
      deletedAt: new Date(),
      email: `${newUser.email}-deleted-${newUser.id}`
    })
    .where(eq(users.id, newUser.id!));

  console.log('✅ Soft delete executed (email modified, deletedAt set)');

  // Step 5: Check what happened to the profile
  console.log('\nStep 5: Checking candidate profile after soft delete');
  const [profileAfterSoftDelete] = await db.select().from(candidateProfiles).where(eq(candidateProfiles.userId, newUser.id!));

  console.log(`Profile still exists: ${!!profileAfterSoftDelete}`);

  if (profileAfterSoftDelete) {
    console.log('⚠️  SOFT DELETE does NOT cascade - profile still exists in database');
    console.log('This is expected because soft delete doesn\'t trigger FK cascade');
  }

  // Step 6: Now test hard delete to see if cascade works
  console.log('\nStep 6: Testing HARD DELETE to verify cascade works');
  await db.delete(users).where(eq(users.id, newUser.id!));
  console.log('✅ Hard delete executed');

  // Step 7: Check if profile was cascade deleted
  console.log('\nStep 7: Checking candidate profile after hard delete');
  const [profileAfterHardDelete] = await db.select().from(candidateProfiles).where(eq(candidateProfiles.userId, newUser.id!));

  if (!profileAfterHardDelete) {
    console.log('✅ CASCADE SUCCESS: Profile was deleted when user was hard deleted');
    console.log('✅ Database FK constraint with onDelete: cascade is working');
  } else {
    console.log('❌ CASCADE FAIL: Profile still exists after hard delete');
  }

  // Step 8: Clean up (in case hard delete didn't work)
  console.log('\nStep 8: Final cleanup');
  await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, newUser.id!));
  console.log('✅ Cleanup complete');

  console.log('\n=== Test Complete ===');
  console.log('\nCONCLUSION:');
  console.log('- Soft delete (current): Does NOT cascade profile deletion');
  console.log('- Hard delete: DOES cascade profile deletion (FK constraint works)');
  console.log('- To implement Feature #159, we need to:');
  console.log('  a) Change to hard delete, OR');
  console.log('  b) Manually delete profile in soft delete action');

  process.exit(0);
}

testCascade().catch(console.error);
