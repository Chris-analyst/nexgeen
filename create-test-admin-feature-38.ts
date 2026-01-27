import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function createTestAdmin() {
  const email = 'admin-test-feature-38@example.com';
  const password = await hash('Test1234!', 10);

  // Check if admin exists
  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    console.log('Admin already exists:', existing[0].id);
    return existing[0];
  }

  const admin = await db.insert(users).values({
    email,
    name: 'Admin Test Feature 38',
    passwordHash: password,
    role: 'admin',
  }).returning();

  console.log('Created admin:', admin[0].id);
  return admin[0];
}

async function createTestCandidate() {
  const email = `candidate-feature-38-${Date.now()}@example.com`;
  const password = await hash('Test1234!', 10);

  const user = await db.insert(users).values({
    email,
    name: 'Test Candidate Feature 38',
    passwordHash: password,
    role: 'student',
  }).returning();

  const profile = await db.insert(candidateProfiles).values({
    userId: user[0].id,
    phone: '+1-555-0123-456',
    location: 'San Francisco, CA',
    skills: ['JavaScript', 'React', 'Node.js', 'TypeScript'],
    employmentType: 'full_time',
    availabilityStatus: 'available',
    about: 'This is a test candidate for Feature #38 verification. Admin should see full details including email: ' + email,
    experience: [{ company: 'Test Company', role: 'Senior Developer', duration: '2020-2023' }],
    education: [{ school: 'Test University', degree: 'BS Computer Science', year: '2019' }],
    portfolioUrl: 'https://test-portfolio.com',
    githubUrl: 'https://github.com/testcandidate',
    linkedinUrl: 'https://linkedin.com/in/testcandidate',
    isStudent: true,
    isGraduate: true,
    resumeUrl: 'https://example.com/resume.pdf', // Mock resume URL
  }).returning();

  console.log('Created test candidate:', user[0].id);
  console.log('Candidate email:', email);
  return { user: user[0], profile: profile[0] };
}

async function main() {
  const admin = await createTestAdmin();
  const candidate = await createTestCandidate();

  console.log('\n========================================');
  console.log('Test Data Created for Feature #38');
  console.log('========================================');
  console.log('Admin Email:', admin.email);
  console.log('Admin Password: Test1234!');
  console.log('Candidate ID:', candidate.user.id);
  console.log('Candidate Name:', candidate.user.name);
  console.log('Candidate Email:', candidate.user.email);
  console.log('Candidate Phone: +1-555-0123-456');
  console.log('\nUse these credentials to test the feature.');
}

main().catch(console.error);
