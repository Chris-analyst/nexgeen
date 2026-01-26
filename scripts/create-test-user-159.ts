import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestData() {
  const email = `test-feature-159-${Date.now()}@example.com`;
  const passwordHash = await hashPassword('TestPassword123');

  const [newUser] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'Feature 159 Test User',
    role: 'student'
  }).returning();

  const [newProfile] = await db.insert(candidateProfiles).values({
    userId: newUser.id!,
    skills: ['javascript', 'react', 'nodejs'],
    phone: '555-0159',
    location: 'Test City, Feature 159',
    employmentType: 'full_time',
    availabilityStatus: 'available',
    about: 'Test user for feature 159 verification'
  }).returning();

  console.log('=== Test Data Created ===');
  console.log(`Email: ${email}`);
  console.log(`Password: TestPassword123`);
  console.log(`User ID: ${newUser.id}`);
  console.log(`Profile ID: ${newProfile.id}`);
  console.log('\nYou can now login and test account deletion.');
}

createTestData().catch(console.error);
