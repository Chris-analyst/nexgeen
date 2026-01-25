/**
 * Create test user with candidate profile for feature 161 testing
 */
import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';

const TEST_EMAIL = `test_ui_candidate_161_${Date.now()}@example.com`;

async function createTestCandidate() {
  const bcrypt = await import('bcryptjs');
  const hashedPassword = await bcrypt.hash('TestPassword123!', 10);

  const [user] = await db.insert(users)
    .values({
      email: TEST_EMAIL,
      name: 'Test UI Candidate 161',
      passwordHash: hashedPassword,
      role: 'student',
    })
    .returning();

  await db.insert(candidateProfiles)
    .values({
      userId: user.id,
      location: 'Los Angeles, CA',
      skills: ['python', 'django', 'postgresql'],
      employmentType: 'full_time',
      availabilityStatus: 'available',
      isStudent: true,
      isGraduate: false,
      about: 'Test candidate for feature 161 - to be deleted and verified removed from search',
    });

  console.log('✓ Test candidate created');
  console.log(`  Email: ${TEST_EMAIL}`);
  console.log(`  User ID: ${user.id}`);
  console.log(`  Password: TestPassword123!`);
  console.log('\nUse these credentials to login and delete the account via UI.');
  console.log('Then verify the candidate is removed from /candidates page.');

  process.exit(0);
}

createTestCandidate();
