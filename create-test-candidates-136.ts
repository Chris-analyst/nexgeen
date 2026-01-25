import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestCandidates() {
  console.log('Creating test candidates for Feature #136...\n');

  const candidates = [
    {
      userId: '011d318d-8cde-4e75-ba2d-fee0c930f6f2', // Feature 132 user
      location: 'Austin, TX',
      skills: ['react', 'typescript', 'node.js', 'postgresql'],
      employmentType: 'full_time' as const,
      availabilityStatus: 'available' as const,
      about: 'Full-stack developer with 5 years of experience',
      isStudent: true,
      isGraduate: false,
    },
    {
      userId: 'cbbd3268-54b1-4428-a539-53b8658c41b7', // Regression test 22 user
      location: 'San Francisco, CA',
      skills: ['vue.js', 'python', 'django', 'aws'],
      employmentType: 'contract' as const,
      availabilityStatus: 'available' as const,
      about: 'Backend engineer specializing in Python',
      isStudent: true,
      isGraduate: false,
    },
    {
      userId: '63b72b49-ea09-4235-9234-6881badf7b8f', // Feature 66 user
      location: 'New York, NY',
      skills: ['angular', 'java', 'spring', 'mongodb'],
      employmentType: 'full_time' as const,
      availabilityStatus: 'employed' as const,
      about: 'Senior Java developer',
      isStudent: false,
      isGraduate: true,
    },
    {
      userId: 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', // Will create new user
      location: 'Seattle, WA',
      skills: ['react', 'next.js', 'tailwind', 'prisma'],
      employmentType: 'open_to_all' as const,
      availabilityStatus: 'available' as const,
      about: 'Full-stack developer passionate about React ecosystem',
      isStudent: true,
      isGraduate: false,
    },
    {
      userId: 'f1e2d3c4-b5a6-4f5e-9d8c-1a2b3c4d5e6f', // Will create new user
      location: 'Austin, TX',
      skills: ['python', 'react', 'fastapi', 'sql'],
      employmentType: 'freelance' as const,
      availabilityStatus: 'available' as const,
      about: 'Freelance developer specializing in React and Python',
      isStudent: true,
      isGraduate: false,
    },
    {
      userId: 'e5d4c3b2-a1f6-4e5d-8c9b-2a3b4c5d6e7f', // Will create new user
      location: 'Austin, TX',
      skills: ['node.js', 'express', 'mongodb', 'react'],
      employmentType: 'full_time' as const,
      availabilityStatus: 'available' as const,
      about: 'MERN stack developer looking for opportunities',
      isStudent: false,
      isGraduate: true,
    },
  ];

  for (const candidate of candidates) {
    try {
      // Check if user exists, if not create one
      let user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, candidate.userId),
      });

      if (!user) {
        // Create a new user
        const [newUser] = await db
          .insert(users)
          .values({
            id: candidate.userId,
            email: `candidate-${candidate.userId.slice(0, 8)}@nexgeen.test`,
            passwordHash: 'hash',
            name: `Test Candidate ${candidate.userId.slice(0, 8)}`,
            role: 'student',
          })
          .returning();
        user = newUser;
        console.log(`✅ Created user: ${user.email}`);
      }

      // Check if profile exists
      const existingProfile = await db.query.candidateProfiles.findFirst({
        where: (profiles, { eq }) => eq(profiles.userId, candidate.userId),
      });

      if (existingProfile) {
        // Update existing profile
        await db
          .update(candidateProfiles)
          .set({
            location: candidate.location,
            skills: candidate.skills,
            employmentType: candidate.employmentType,
            availabilityStatus: candidate.availabilityStatus,
            about: candidate.about,
            isStudent: candidate.isStudent,
            isGraduate: candidate.isGraduate,
          })
          .where(eq(candidateProfiles.userId, candidate.userId));
        console.log(`✅ Updated profile for: ${user.email}`);
      } else {
        // Create new profile
        await db.insert(candidateProfiles).values({
          userId: candidate.userId,
          location: candidate.location,
          skills: candidate.skills,
          employmentType: candidate.employmentType,
          availabilityStatus: candidate.availabilityStatus,
          about: candidate.about,
          isStudent: candidate.isStudent,
          isGraduate: candidate.isGraduate,
        });
        console.log(`✅ Created profile for: ${user.email}`);
      }
    } catch (error) {
      console.error(`❌ Error creating candidate ${candidate.userId}:`, error);
    }
  }

  console.log('\n✅ Test candidates created successfully!');
  console.log('Summary:');
  console.log('- 2 candidates in Austin, TX (with React skills)');
  console.log('- 1 candidate in San Francisco, CA');
  console.log('- 1 candidate in New York, NY');
  console.log('- 1 candidate in Seattle, WA');
  console.log('- Multiple candidates with React skills');
  console.log('- Mix of employment types and availability statuses');
}

createTestCandidates().catch(console.error);
