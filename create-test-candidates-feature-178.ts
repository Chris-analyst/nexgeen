import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';

async function createTestCandidates() {
  try {
    console.log('Creating test candidates with special character skills...');

    // Create test user with C++ skill
    const user1Id = randomUUID();
    await db.insert(users).values({
      id: user1Id,
      email: `test178cpp@nexgeen.test`,
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Alice C++ Developer',
      role: 'student',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.insert(candidateProfiles).values({
      id: randomUUID(),
      userId: user1Id,
      location: 'San Francisco, CA',
      skills: ['C++', 'Python', 'JavaScript'],
      employmentType: 'full_time',
      availabilityStatus: 'available',
      about: 'Expert C++ developer with 5 years experience',
      isStudent: true,
      isGraduate: false,
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('✅ Created C++ developer candidate');

    // Create test user with C# skill
    const user2Id = randomUUID();
    await db.insert(users).values({
      id: user2Id,
      email: `test178csharp@nexgeen.test`,
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Bob C# Developer',
      role: 'student',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.insert(candidateProfiles).values({
      id: randomUUID(),
      userId: user2Id,
      location: 'Austin, TX',
      skills: ['C#', '.NET', 'Azure'],
      employmentType: 'contract',
      availabilityStatus: 'available',
      about: 'Senior C# and .NET developer',
      isStudent: true,
      isGraduate: false,
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('✅ Created C# developer candidate');

    // Create test user with node.js skill
    const user3Id = randomUUID();
    await db.insert(users).values({
      id: user3Id,
      email: `test178nodejs@nexgeen.test`,
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Charlie Node.js Developer',
      role: 'student',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.insert(candidateProfiles).values({
      id: randomUUID(),
      userId: user3Id,
      location: 'New York, NY',
      skills: ['node.js', 'TypeScript', 'Express'],
      employmentType: 'freelance',
      availabilityStatus: 'available',
      about: 'Full-stack Node.js developer',
      isStudent: true,
      isGraduate: false,
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('✅ Created Node.js developer candidate');

    // Create test user with react (quoted) skill
    const user4Id = randomUUID();
    await db.insert(users).values({
      id: user4Id,
      email: `test178quotes@nexgeen.test`,
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Diana React Developer',
      role: 'student',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await db.insert(candidateProfiles).values({
      id: randomUUID(),
      userId: user4Id,
      location: 'Seattle, WA',
      skills: ['React', 'Redux', 'TypeScript'],
      employmentType: 'full_time',
      availabilityStatus: 'available',
      about: 'Frontend developer specializing in React',
      isStudent: true,
      isGraduate: false,
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('✅ Created React developer candidate');

    console.log('\n✅ All test candidates created successfully!');
    console.log('\nTest Data Created:');
    console.log('- test178cpp@nexgeen.test (C++)');
    console.log('- test178csharp@nexgeen.test (C#)');
    console.log('- test178nodejs@nexgeen.test (node.js)');
    console.log('- test178quotes@nexgeen.test (React)');
    console.log('\nYou can now search for these skills to verify Feature #178');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test candidates:', error);
    process.exit(1);
  }
}

createTestCandidates();
