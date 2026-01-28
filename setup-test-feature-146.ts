import { db } from './lib/db/drizzle';
import { users, programs, candidates } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function setupFeature146Test() {
  console.log('Setting up test data for Feature #146...');

  // 1. Create admin user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const [adminUser] = await db.insert(users).values({
    email: 'admin@feature146.test',
    passwordHash: hashedPassword,
    role: 'admin',
    name: 'Feature 146 Test Admin',
    emailVerified: true,
  }).returning();

  console.log('✅ Created admin user:', adminUser.email);

  // 2. Create a test program
  const [testProgram] = await db.insert(programs).values({
    title: 'Feature 146 Test Program',
    slug: 'feature-146-test-program',
    description: 'This program will be deleted to test deep linking',
    shortDescription: 'Test program for feature 146',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
    price: 199,
    duration: 8,
    level: 'intermediate',
    isActive: true,
  }).returning();

  console.log('✅ Created test program:', testProgram.title, 'ID:', testProgram.id);

  // 3. Create a test candidate
  const [testCandidate] = await db.insert(candidates).values({
    userId: adminUser.id,
    name: 'Feature 146 Test Candidate',
    email: 'candidate@feature146.test',
    phone: '555-0146',
    location: 'Test City',
    skills: ['JavaScript', 'React', 'Testing'],
    experience: '2 years',
    education: 'Bachelor\'s in Computer Science',
    bio: 'This candidate profile will be deleted to test deep linking',
    resumeFilename: 'test-resume-146.pdf',
    resumeUrl: '/uploads/resumes/test-resume-146.pdf',
    status: 'active',
    isStudent: true,
  }).returning();

  console.log('✅ Created test candidate:', testCandidate.name, 'ID:', testCandidate.id);

  console.log('\n========================================');
  console.log('TEST DATA CREATED FOR FEATURE #146');
  console.log('========================================');
  console.log('Admin Email:', adminUser.email);
  console.log('Admin Password: password123');
  console.log('Program ID:', testProgram.id);
  console.log('Program URL:', `http://localhost:3000/programs/${testProgram.slug}`);
  console.log('Candidate ID:', testCandidate.id);
  console.log('Candidate URL:', `http://localhost:3000/candidates/${testCandidate.id}`);
  console.log('\nNext steps:');
  console.log('1. Login as admin');
  console.log('2. Delete program ID:', testProgram.id);
  console.log('3. Try to access program URL');
  console.log('4. Delete candidate ID:', testCandidate.id);
  console.log('5. Try to access candidate URL');
  console.log('========================================\n');

  process.exit(0);
}

setupFeature146Test().catch(console.error);
