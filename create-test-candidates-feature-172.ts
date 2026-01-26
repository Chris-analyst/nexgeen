import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { hash } from 'bcryptjs';

const LOCATIONS = [
  'San Francisco, CA',
  'Austin, TX',
  'New York, NY',
  'Seattle, WA',
  'Boston, MA',
  'Denver, CO',
  'Los Angeles, CA',
  'Chicago, IL',
  'Portland, OR',
  'Miami, FL',
];

const SKILLS_LIST = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python',
  'Java', 'C++', 'Go', 'Rust', 'PHP',
  'AWS', 'Docker', 'Kubernetes', 'Terraform',
  'SQL', 'PostgreSQL', 'MongoDB', 'Redis',
  'Git', 'CI/CD', 'Agile', 'Scrum',
];

const EMPLOYMENT_TYPES = ['full_time', 'contract', 'freelance', 'open_to_all'];
const AVAILABILITY_STATUSES = ['available', 'not_available', 'employed'];

function getRandomSkills(): string[] {
  const numSkills = Math.floor(Math.random() * 5) + 2; // 2-6 skills
  const shuffled = [...SKILLS_LIST].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, numSkills);
}

async function createTestCandidates() {
  console.log('Creating 50 test candidates for pagination testing...');

  try {
    const hashedPassword = await hash('Password123!', 10);

    for (let i = 1; i <= 50; i++) {
      const email = `test_candidate_${i}_${Date.now()}@example.com`;
      const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
      const skills = getRandomSkills();
      const employmentType = EMPLOYMENT_TYPES[Math.floor(Math.random() * EMPLOYMENT_TYPES.length)];
      const availabilityStatus = AVAILABILITY_STATUSES[Math.floor(Math.random() * AVAILABILITY_STATUSES.length)];
      const isStudent = Math.random() > 0.5;
      const isGraduate = isStudent && Math.random() > 0.3;

      // Create user
      const [user] = await db
        .insert(users)
        .values({
          email,
          name: `Test Candidate ${i}`,
          passwordHash: hashedPassword,
          role: 'student',
        })
        .returning();

      // Create candidate profile
      await db.insert(candidateProfiles).values({
        userId: user.id,
        location,
        skills,
        employmentType,
        availabilityStatus,
        isStudent,
        isGraduate,
        about: `Experienced professional with expertise in ${skills.slice(0, 3).join(', ')}. Looking for ${employmentType === 'open_to_all' ? 'opportunities' : employmentType} roles.`,
      });

      console.log(`✓ Created candidate ${i}/50: ${email}`);
    }

    console.log('\n✅ Successfully created 50 test candidates!');
    console.log('You can now test pagination at http://localhost:3000/candidates');
  } catch (error) {
    console.error('❌ Error creating test candidates:', error);
    process.exit(1);
  }
}

createTestCandidates();
