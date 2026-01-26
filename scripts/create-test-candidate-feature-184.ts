import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestCandidate() {
  const email = `test-feature-184-${Date.now()}@example.com`;
  const password = await hash('Password123', 10);

  // Create user
  const [user] = await db.insert(users).values({
    email,
    passwordHash: password,
    name: 'Test Frontend Candidate',
    role: 'student',
  }).returning();

  console.log('Created user:', user.id);

  // Create candidate profile with frontend/front-end skills
  const [profile] = await db.insert(candidateProfiles).values({
    userId: user.id,
    location: 'San Francisco, CA',
    employmentType: 'full_time',
    availabilityStatus: 'available',
    isStudent: true,
    isGraduate: false,
    skills: ['frontend', 'front-end', 'react', 'vue.js'],
    about: 'Passionate frontend developer with expertise in modern frameworks.',
  }).returning();

  console.log('Created candidate profile:', profile.id);
  console.log('Skills:', profile.skills);
  console.log('\n✅ Test candidate created with skills: frontend, front-end');
  console.log('📧 Email:', email);
  console.log('🔑 Password: Password123');
  console.log('\nYou can now search for "front" to find this candidate.');
}

createTestCandidate().catch(console.error);
