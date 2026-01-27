import { db } from '../lib/db/drizzle';
import { candidateProfiles, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature87() {
  console.log('=== Feature #87: Complete Candidate Profile Creation Flow ===\n');

  // Find the test user
  const testUser = await db.query.users.findFirst({
    where: eq(users.email, 'feature87_test_12345@example.com')
  });

  if (!testUser) {
    console.log('❌ Test user not found');
    return;
  }

  console.log('✅ Test user found:');
  console.log(`   ID: ${testUser.id}`);
  console.log(`   Name: ${testUser.name}`);
  console.log(`   Email: ${testUser.email}\n`);

  // Check if candidate profile exists
  const profile = await db.query.candidateProfiles.findFirst({
    where: eq(candidateProfiles.userId, testUser.id)
  });

  if (!profile) {
    console.log('❌ Candidate profile not found in database');
    return;
  }

  console.log('✅ Candidate profile found in database:');
  console.log(`   Phone: ${profile.phone || 'N/A'}`);
  console.log(`   Location: ${profile.location || 'N/A'}`);
  console.log(`   Employment Type: ${profile.employmentType}`);
  console.log(`   Availability: ${profile.availabilityStatus}`);
  console.log(`   About: ${profile.about ? profile.about.substring(0, 50) + '...' : 'N/A'}`);
  console.log(`   Skills: [${profile.skills.join(', ')}]`);
  console.log(`   Portfolio: ${profile.portfolioUrl || 'N/A'}`);
  console.log(`   GitHub: ${profile.githubUrl || 'N/A'}`);
  console.log(`   LinkedIn: ${profile.linkedinUrl || 'N/A'}`);
  console.log(`   Is Student: ${profile.isStudent}`);
  console.log(`   Is Graduate: ${profile.isGraduate}`);
  console.log(`   Resume URL: ${profile.resumeUrl || 'N/A'}`);

  // Verify all fields
  console.log('\n📋 Field Verification:');
  console.log(`   Phone matches: ${profile.phone === '+1 (555) 123-4567' ? '✅' : '❌'}`);
  console.log(`   Location matches: ${profile.location === 'San Francisco, CA' ? '✅' : '❌'}`);
  console.log(`   Employment Type matches: ${profile.employmentType === 'open_to_all' ? '✅' : '❌'}`);
  console.log(`   Availability matches: ${profile.availabilityStatus === 'available' ? '✅' : '❌'}`);
  console.log(`   About contains "Feature 87 Test": ${profile.about?.includes('Feature 87 Test') ? '✅' : '❌'}`);
  console.log(`   Skills array has 3 items: ${profile.skills.length === 3 ? '✅' : '❌'}`);
  console.log(`   Has React skill: ${profile.skills.includes('React') ? '✅' : '❌'}`);
  console.log(`   Has TypeScript skill: ${profile.skills.includes('TypeScript') ? '✅' : '❌'}`);
  console.log(`   Has Node.js skill: ${profile.skills.includes('Node.js') ? '✅' : '❌'}`);
  console.log(`   Portfolio URL matches: ${profile.portfolioUrl === 'https://feature87-test.dev' ? '✅' : '❌'}`);
  console.log(`   GitHub URL matches: ${profile.githubUrl === 'https://github.com/feature87-test' ? '✅' : '❌'}`);
  console.log(`   LinkedIn URL matches: ${profile.linkedinUrl === 'https://linkedin.com/in/feature87-test' ? '✅' : '❌'}`);
  console.log(`   Is Student checked: ${profile.isStudent === true ? '✅' : '❌'}`);
  console.log(`   Is Graduate checked: ${profile.isGraduate === true ? '✅' : '❌'}`);

  console.log('\n✅ Feature #87 VERIFICATION COMPLETE');
  console.log('   Profile successfully created and persisted to database!');
}

verifyFeature87().catch(console.error);
