import { db } from './lib/db/drizzle';
import { users, candidates } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestCandidates() {
  console.log('Creating test candidates for Feature #171...');

  // Create test users with candidates
  const testCandidates = [
    {
      email: 'test_react_austin_171@example.com',
      name: 'React Dev Austin',
      location: 'Austin, TX',
      skills: ['react', 'typescript', 'node.js'],
      employmentType: 'full_time',
      availabilityStatus: 'available',
    },
    {
      email: 'test_python_seattle_171@example.com',
      name: 'Python Dev Seattle',
      location: 'Seattle, WA',
      skills: ['python', 'django', 'postgresql'],
      employmentType: 'contract',
      availabilityStatus: 'available',
    },
    {
      email: 'test_java_ny_171@example.com',
      name: 'Java Dev New York',
      location: 'New York, NY',
      skills: ['java', 'spring', 'mysql'],
      employmentType: 'full_time',
      availabilityStatus: 'employed',
    },
  ];

  for (const testUser of testCandidates) {
    const hashedPassword = await hash('password123', 10);

    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, testUser.email));
    if (existing.length > 0) {
      console.log(`User ${testUser.email} already exists, skipping...`);
      continue;
    }

    // Create user
    const [user] = await db.insert(users).values({
      email: testUser.email,
      passwordHash: hashedPassword,
      name: testUser.name,
    }).returning();

    // Create candidate profile
    await db.insert(candidates).values({
      userId: user.id,
      location: testUser.location,
      skills: testUser.skills,
      employmentType: testUser.employmentType,
      availabilityStatus: testUser.availabilityStatus,
      isStudent: false,
      isGraduate: false,
    });

    console.log(`Created candidate: ${testUser.name}`);
  }

  console.log('Test candidates created successfully!');
  process.exit(0);
}

createTestCandidates().catch(console.error);
