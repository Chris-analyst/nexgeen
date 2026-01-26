import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';

async function createTestCandidate() {
  try {
    const userId = randomUUID();
    const hashedPassword = await bcrypt.hash('TestPassword123', 10);

    // Create user
    const [user] = await db.insert(users).values({
      id: userId,
      name: 'Test Candidate 146 Regression',
      email: `testcandidate146-${Date.now()}@example.com`,
      passwordHash: hashedPassword,
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    // Create candidate profile
    const [candidate] = await db.insert(candidateProfiles).values({
      userId: userId,
      title: 'Software Engineer',
      location: 'San Francisco, CA',
      skills: ['JavaScript', 'React', 'Node.js'],
      experience: '5 years',
      education: 'BS Computer Science',
      bio: 'Test candidate for Feature #146 regression test',
      isStudentBadge: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    console.log('✅ Test candidate created:');
    console.log('   User ID:', user.id);
    console.log('   Email:', user.email);
    console.log('   Candidate ID:', candidate.id);
    console.log('');
    console.log('Test this URL: http://localhost:3000/candidates/' + candidate.id);
  } catch (error) {
    console.error('❌ Error creating test candidate:', error);
  } finally {
    process.exit(0);
  }
}

createTestCandidate();
