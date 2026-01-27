import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testVisibility() {
  console.log('Testing Feature #40: Profile Visibility Settings\n');

  // Find the test user
  const testUser = await db.query.users.findFirst({
    where: eq(users.email, 'feature40-test@example.com'),
  });

  if (!testUser) {
    console.log('❌ Test user not found. Creating one...');
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.hash('testpassword123', 10);

    const [newUser] = await db.insert(users).values({
      name: 'Feature 40 Test User',
      email: 'feature40-test@example.com',
      passwordHash,
      role: 'student',
    }).returning();

    console.log('✅ Created test user:', newUser.id);

    // Create candidate profile with PUBLIC visibility
    await db.insert(candidateProfiles).values({
      userId: newUser.id,
      location: 'Test City, TX',
      employmentType: 'open_to_all',
      availabilityStatus: 'available',
      skills: ['JavaScript', 'React', 'Node.js'],
      experience: [],
      education: [],
      visibility: 'public',
    });

    console.log('✅ Created candidate profile with PUBLIC visibility');
  } else {
    console.log('✅ Found test user:', testUser.id);

    // Check current visibility
    const profile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, testUser.id),
    });

    if (profile) {
      console.log(`Current visibility: ${profile.visibility}`);

      // Update to PUBLIC for testing
      await db.update(candidateProfiles)
        .set({ visibility: 'public' })
        .where(eq(candidateProfiles.userId, testUser.id));

      console.log('✅ Updated visibility to: public');
    } else {
      // Create profile if it doesn't exist
      await db.insert(candidateProfiles).values({
        userId: testUser.id,
        location: 'Test City, TX',
        employmentType: 'open_to_all',
        availabilityStatus: 'available',
        skills: ['JavaScript', 'React', 'Node.js'],
        experience: [],
        education: [],
        visibility: 'public',
      });

      console.log('✅ Created candidate profile with PUBLIC visibility');
    }
  }

  // Count candidates by visibility
  const allProfiles = await db.query.candidateProfiles.findMany();

  const counts = {
    public: 0,
    private: 0,
    employers_only: 0,
  };

  allProfiles.forEach((p) => {
    counts[p.visibility as keyof typeof counts]++;
  });

  console.log('\n📊 Visibility distribution:');
  console.log(`- Public: ${counts.public}`);
  console.log(`- Private: ${counts.private}`);
  console.log(`- Employers Only: ${counts.employers_only}`);
  console.log(`- Total: ${allProfiles.length}`);

  // Test that API filters correctly
  console.log('\n🔍 Testing API filter...');
  const response = await fetch('http://localhost:3000/api/candidates');
  const data = await response.json();

  console.log(`✅ API returned ${data.candidates.length} candidates (should only include public profiles)`);

  // Check if our test user is in the results
  const testUserInResults = data.candidates.find((c: any) => c.name.includes('Feature 40'));
  if (testUserInResults) {
    console.log('✅ Test user FOUND in public results (visibility is working correctly)');
  } else {
    console.log('❌ Test user NOT found in public results (visibility might be set to private)');
  }

  process.exit(0);
}

testVisibility().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
