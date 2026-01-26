import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestCandidateWithLongName() {
  try {
    // Create user with very long name
    const email = `test_long_name_${Date.now()}@example.com`;
    const password = 'password123';

    console.log('Creating user with very long name...');

    // First check if user already exists
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    let userId: string;

    if (existingUsers.length > 0) {
      userId = existingUsers[0].id;
      console.log('User already exists:', userId);
    } else {
      // Hash password
      const bcrypt = await import('bcryptjs');
      const passwordHash = await bcrypt.hash(password, 10);

      const newUsers = await db
        .insert(users)
        .values({
          email,
          passwordHash,
          name: 'Dr. Alexander Maximilian Christopherson Van Der Berg III', // Long name (60 characters)
          role: 'student',
          emailVerified: true,
        })
        .returning();

      userId = newUsers[0].id;
      console.log('User created:', userId);
    }

    // Create candidate profile with long skills
    console.log('Creating candidate profile...');

    const longSkills = [
      'Advanced Software Engineering And Development With Specialization In Full Stack Web Technologies',
      'Machine Learning And Artificial Intelligence With Deep Learning Frameworks',
      'Cloud Infrastructure Architecture With Microservices And Distributed Systems',
      'Blockchain Development And Smart Contract Programming With Solidity',
      'Mobile Application Development Using React Native And Flutter Cross Platform Frameworks',
      'DevOps And Site Reliability Engineering With Kubernetes And Docker Containerization',
      'Cybersecurity And Ethical Hacking With Penetration Testing And Network Security',
      'Data Science And Analytics With Python R And Statistical Modeling Techniques',
      'User Experience Design And Interface Development Using Modern Design Systems',
      'Quantum Computing And Cryptography With Advanced Mathematical Algorithms'
    ];

    // Check if candidate profile exists
    const existingProfiles = await db
      .select()
      .from(candidateProfiles)
      .where(eq(candidateProfiles.userId, userId));

    if (existingProfiles.length > 0) {
      console.log('Candidate profile already exists:', existingProfiles[0].id);

      // Update with long skills
      await db
        .update(candidateProfiles)
        .set({
          skills: longSkills,
          location: 'San Francisco, California, United States of America with a very long address string',
          employmentType: 'full_time',
          availabilityStatus: 'available',
          isStudent: true,
          about: 'This is a test candidate with very long text to verify text overflow handling. ' +
                 'The name should be truncated with ellipsis, and hovering should show the full name. ' +
                 'Skills should also be truncated appropriately in the candidate card grid.'
        })
        .where(eq(candidateProfiles.userId, userId));

      console.log('Candidate profile updated with long skills and location');
    } else {
      const newProfiles = await db
        .insert(candidateProfiles)
        .values({
          userId: userId,
          skills: longSkills,
          location: 'San Francisco, California, United States of America with a very long address string',
          employmentType: 'full_time',
          availabilityStatus: 'available',
          isStudent: true,
          about: 'This is a test candidate with very long text to verify text overflow handling. ' +
                 'The name should be truncated with ellipsis, and hovering should show the full name. ' +
                 'Skills should also be truncated appropriately in the candidate card grid.'
        })
        .returning();

      console.log('Candidate profile created:', newProfiles[0].id);
    }

    console.log('\n✅ Test candidate with long name created successfully!');
    console.log('\nCandidate Details:');
    console.log('- Name length: 60 characters');
    console.log('- Location length: ~85 characters');
    console.log('- Skills count: 10 very long skill names');
    console.log('- Each skill: 100-120 characters');

    console.log('\n📝 You can now test text overflow on /candidates page');

  } catch (error) {
    console.error('Error creating test candidate:', error);
    process.exit(1);
  }
}

createTestCandidateWithLongName()
  .then(() => {
    console.log('\n✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
