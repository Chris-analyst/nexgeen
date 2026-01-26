import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestData() {
  console.log('Creating test data for Feature #247...');

  // Create admin user
  const adminEmail = 'admin247@example.com';
  const adminPassword = await hash('password123', 10);

  const [existingAdmin] = await db
    .select()
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  let adminId: string;

  if (existingAdmin) {
    adminId = existingAdmin.id;
    console.log('Admin already exists:', adminId);
  } else {
    const [admin] = await db
      .insert(users)
      .values({
        email: adminEmail,
        passwordHash: adminPassword,
        name: 'Admin User 247',
        role: 'admin',
      })
      .returning();
    adminId = admin.id;
    console.log('Created admin:', adminId);
  }

  // Create test candidates with different availability statuses
  const candidateData = [
    {
      email: 'candidate247_available1@example.com',
      name: 'Available Candidate One',
      availabilityStatus: 'available',
      employmentType: 'full_time',
      location: 'Austin, TX',
      skills: ['javascript', 'react', 'node.js'],
      isStudent: true,
    },
    {
      email: 'candidate247_available2@example.com',
      name: 'Available Candidate Two',
      availabilityStatus: 'available',
      employmentType: 'contract',
      location: 'San Francisco, CA',
      skills: ['python', 'django', 'postgresql'],
      isStudent: true,
    },
    {
      email: 'candidate247_available3@example.com',
      name: 'Available Candidate Three',
      availabilityStatus: 'available',
      employmentType: 'freelance',
      location: 'New York, NY',
      skills: ['java', 'spring', 'microservices'],
      isStudent: false,
    },
    {
      email: 'candidate247_notavailable1@example.com',
      name: 'Not Available Candidate One',
      availabilityStatus: 'not_available',
      employmentType: 'full_time',
      location: 'Seattle, WA',
      skills: ['typescript', 'angular', 'aws'],
      isStudent: true,
    },
    {
      email: 'candidate247_employed1@example.com',
      name: 'Employed Candidate One',
      availabilityStatus: 'employed',
      employmentType: 'full_time',
      location: 'Boston, MA',
      skills: ['go', 'kubernetes', 'docker'],
      isStudent: false,
    },
  ];

  for (const candidate of candidateData) {
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, candidate.email))
      .limit(1);

    if (existingUser) {
      console.log('Candidate already exists:', candidate.email);
      continue;
    }

    const password = await hash('password123', 10);

    const [user] = await db
      .insert(users)
      .values({
        email: candidate.email,
        passwordHash: password,
        name: candidate.name,
        role: 'student',
      })
      .returning();

    await db.insert(candidateProfiles).values({
      userId: user.id,
      location: candidate.location,
      skills: candidate.skills,
      employmentType: candidate.employmentType as any,
      availabilityStatus: candidate.availabilityStatus as any,
      isStudent: candidate.isStudent,
      isGraduate: false,
      about: `Test candidate for Feature #247. ${candidate.availabilityStatus} and ${candidate.employmentType}.`,
    });

    console.log('Created candidate:', candidate.email);
  }

  console.log('\nTest data creation complete!');
  console.log('===========================================');
  console.log('Admin Credentials:');
  console.log(`  Email: ${adminEmail}`);
  console.log(`  Password: password123`);
  console.log('\nCandidates created:');
  console.log('  - 3 available candidates');
  console.log('  - 1 not available candidate');
  console.log('  - 1 employed candidate');
  console.log('===========================================');
}

createTestData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error creating test data:', error);
    process.exit(1);
  });
