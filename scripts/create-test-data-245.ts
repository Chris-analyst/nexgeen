/**
 * Feature #245: File upload concurrent handling
 *
 * Creates test data for verifying concurrent file upload handling.
 */

import { db } from '../lib/db/drizzle';
import { users, candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcryptjs';

async function createTestData() {
  console.log('Creating test data for Feature #245...\n');

  // Hash password for test user
  const passwordHash = await hash('password123', 10);

  // Create test user
  const [testUser] = await db.insert(users).values({
    email: 'testuser245@example.com',
    passwordHash: passwordHash,
    name: 'Test User 245',
  }).onConflictDoNothing({
    target: users.email,
  }).returning();

  if (!testUser) {
    console.log('✅ Test user already exists');
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, 'testuser245@example.com'),
    });

    // Create or update candidate profile
    await db.insert(candidateProfiles).values({
      userId: existingUser!.id,
      phone: '+1234567890',
      location: 'Test City',
      employmentType: 'full_time',
      availabilityStatus: 'available',
      about: 'Test user for concurrent file upload testing',
      skills: ['JavaScript', 'TypeScript', 'React'],
      resumeUrl: '/resumes/test-initial-245.pdf',
      isStudent: false,
      isGraduate: false,
    }).onConflictDoUpdate({
      target: candidateProfiles.userId,
      set: {
        resumeUrl: '/resumes/test-initial-245.pdf',
      },
    });

    console.log('✅ Candidate profile ready');
    console.log('\nTest Data Created:');
    console.log('- Email: testuser245@example.com');
    console.log('- Password: password123');
    console.log('- Initial Resume URL: /resumes/test-initial-245.pdf');
    return;
  }

  // Create candidate profile
  await db.insert(candidateProfiles).values({
    userId: testUser.id,
    phone: '+1234567890',
    location: 'Test City',
    employmentType: 'full_time',
    availabilityStatus: 'available',
    about: 'Test user for concurrent file upload testing',
    skills: ['JavaScript', 'TypeScript', 'React'],
    resumeUrl: '/resumes/test-initial-245.pdf',
    isStudent: false,
    isGraduate: false,
  });

  console.log('✅ Test user created');
  console.log('✅ Candidate profile created');
  console.log('\nTest Data Created:');
  console.log('- Email: testuser245@example.com');
  console.log('- Password: password123');
  console.log('- Initial Resume URL: /resumes/test-initial-245.pdf');
}

createTestData()
  .then(() => {
    console.log('\n✅ Test data creation complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error creating test data:', error);
    process.exit(1);
  });
