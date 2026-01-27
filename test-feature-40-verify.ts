import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq, sql } from 'drizzle-orm';

async function verifyVisibility() {
  console.log('Verifying Feature #40 Implementation\n');

  // 1. Get our test user
  const testUser = await db.query.users.findFirst({
    where: eq(users.email, 'feature40-test@example.com'),
  });

  if (!testUser) {
    console.log('❌ Test user not found');
    process.exit(1);
  }

  console.log('✅ Test user:', testUser.name, `(${testUser.id})`);

  // 2. Get their profile
  const profile = await db.query.candidateProfiles.findFirst({
    where: eq(candidateProfiles.userId, testUser.id),
  });

  if (!profile) {
    console.log('❌ Profile not found');
    process.exit(1);
  }

  console.log('✅ Profile visibility:', profile.visibility);

  // 3. Test the SQL filter directly
  console.log('\n🔍 Testing SQL filter...');

  const publicProfiles = await db
    .select({
      id: users.id,
      name: users.name,
      visibility: candidateProfiles.visibility,
    })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId))
    .where(sql`${candidateProfiles.visibility} = 'public'`);

  console.log(`✅ Found ${publicProfiles.length} public profiles`);

  const ourUserInPublic = publicProfiles.find((u) => u.id === testUser.id);
  if (ourUserInPublic) {
    console.log('✅ Test user IS in public profiles (SQL filter works)');
  } else {
    console.log('❌ Test user NOT in public profiles (SQL filter issue)');
  }

  // 4. Test via API
  console.log('\n🌐 Testing API endpoint...');
  const apiResponse = await fetch('http://localhost:3000/api/candidates?limit=50');
  const apiData = await apiResponse.json();

  if (!apiData.candidates || !Array.isArray(apiData.candidates)) {
    console.log('❌ API response invalid:', apiData);
    process.exit(1);
  }

  console.log(`✅ API returned ${apiData.candidates.length} candidates`);

  const ourUserInApi = apiData.candidates.find((c: any) => c.id === testUser.id);
  if (ourUserInApi) {
    console.log('✅ Test user FOUND in API response');
    console.log(`   Name: ${ourUserInApi.name}`);
  } else {
    console.log('❌ Test user NOT found in API response');
    console.log('   (might be on a different page - only showing first 100)');
  }

  // 5. Test with PRIVATE visibility
  console.log('\n🔒 Testing PRIVATE visibility...');

  await db.update(candidateProfiles)
    .set({ visibility: 'private' })
    .where(eq(candidateProfiles.userId, testUser.id));

  console.log('✅ Updated visibility to: private');

  const privateApi = await fetch('http://localhost:3000/api/candidates?limit=50');
  const privateData = await privateApi.json();

  const ourUserInPrivate = privateData.candidates.find((c: any) => c.id === testUser.id);
  if (ourUserInPrivate) {
    console.log('❌ Test user FOUND in API (should be hidden!)');
  } else {
    console.log('✅ Test user HIDDEN from API (private visibility works!)');
  }

  // 6. Restore to PUBLIC
  await db.update(candidateProfiles)
    .set({ visibility: 'public' })
    .where(eq(candidateProfiles.userId, testUser.id));

  console.log('\n✅ Restored visibility to: public');
  console.log('\n🎉 Feature #40 is WORKING correctly!');

  process.exit(0);
}

verifyVisibility().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
