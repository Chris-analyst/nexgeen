import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestData() {
  console.log('Creating test data for Feature #246: Export candidates to CSV');

  // Create admin user
  const adminPassword = await hashPassword('admin123');
  const [admin] = await db.insert(users)
    .values({
      name: 'Admin User',
      email: 'admin246@nexgeen.com',
      passwordHash: adminPassword,
      role: 'admin',
      emailVerified: true,
    })
    .returning();

  console.log('✓ Created admin:', admin.email);

  // Create test candidates with diverse data
  const candidates = [
    {
      name: 'John Smith',
      email: 'john.smith246@example.com',
      location: 'Austin, TX',
      skills: ['JavaScript', 'React', 'Node.js', 'TypeScript'],
      employmentType: 'full_time',
      availabilityStatus: 'available',
      isStudent: true,
      isGraduate: false,
      about: 'Passionate developer with 3 years of experience',
    },
    {
      name: 'Sakura Tanaka',
      email: 'sakura.tanaka246@example.com',
      location: 'San Francisco, CA',
      skills: ['Python', 'Django', 'PostgreSQL', 'AWS'],
      employmentType: 'contract',
      availabilityStatus: 'employed',
      isStudent: false,
      isGraduate: true,
      about: 'Senior backend engineer interested in distributed systems',
    },
    {
      name: 'Maria García',
      email: 'maria.garcia246@example.com',
      location: 'Madrid, Spain',
      skills: ['Java', 'Spring Boot', 'Kubernetes', 'Docker'],
      employmentType: 'open_to_all',
      availabilityStatus: 'available',
      isStudent: true,
      isGraduate: true,
      about: 'Full-stack developer seeking new opportunities',
    },
    {
      name: 'Ahmed Hassan',
      email: 'ahmed.hassan246@example.com',
      location: 'Dubai, UAE',
      skills: ['React', 'Next.js', 'GraphQL', 'MongoDB'],
      employmentType: 'full_time',
      availabilityStatus: 'not_available',
      isStudent: false,
      isGraduate: false,
      about: 'Frontend specialist with UX design skills',
    },
    {
      name: '李伟 (Li Wei)',
      email: 'li.wei246@example.com',
      location: 'Beijing, China',
      skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning'],
      employmentType: 'contract',
      availabilityStatus: 'available',
      isStudent: true,
      isGraduate: false,
      about: 'AI/ML enthusiast working on computer vision projects',
    },
    {
      name: 'Emma Johnson',
      email: 'emma.johnson246@example.com',
      location: 'New York, NY',
      skills: ['Ruby', 'Rails', 'JavaScript', 'PostgreSQL'],
      employmentType: 'freelance',
      availabilityStatus: 'available',
      isStudent: false,
      isGraduate: true,
      about: 'Full-stack developer available for freelance projects',
    },
    {
      name: 'James Wilson',
      email: 'james.wilson246@example.com',
      location: 'London, UK',
      skills: ['Go', 'Kubernetes', 'AWS', 'Terraform'],
      employmentType: 'full_time',
      availabilityStatus: 'employed',
      isStudent: false,
      isGraduate: true,
      about: 'DevOps engineer with 5 years experience',
    },
    {
      name: 'Yuki Sato',
      email: 'yuki.sato246@example.com',
      location: 'Tokyo, Japan',
      skills: ['Swift', 'iOS', 'Objective-C', 'React Native'],
      employmentType: 'open_to_all',
      availabilityStatus: 'available',
      isStudent: true,
      isGraduate: false,
      about: 'Mobile developer passionate about iOS development',
    },
  ];

  for (const candidate of candidates) {
    const password = await hashPassword('password123');
    const [user] = await db.insert(users)
      .values({
        name: candidate.name,
        email: candidate.email,
        passwordHash: password,
        role: 'student',
        emailVerified: true,
      })
      .returning();

    await db.insert(candidateProfiles)
      .values({
        userId: user.id,
        location: candidate.location,
        skills: candidate.skills,
        employmentType: candidate.employmentType as any,
        availabilityStatus: candidate.availabilityStatus as any,
        isStudent: candidate.isStudent,
        isGraduate: candidate.isGraduate,
        about: candidate.about,
        resumeUrl: null,
      });

    console.log(`✓ Created candidate: ${candidate.name} (${candidate.email})`);
  }

  console.log('\n✅ Test data creation complete!');
  console.log('\nAdmin credentials:');
  console.log('  Email: admin246@nexgeen.com');
  console.log('  Password: admin123');
  console.log('\nCandidate credentials (all use password: password123):');
  candidates.forEach(c => {
    console.log(`  ${c.name}: ${c.email}`);
  });

  process.exit(0);
}

createTestData().catch((error) => {
  console.error('Error creating test data:', error);
  process.exit(1);
});
