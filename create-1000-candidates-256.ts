/**
 * Feature #256: Create 1000 test candidates for performance testing
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import bcrypt from 'bcryptjs';

// Sample data for generating diverse candidates
const firstNames = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Donald', 'Sandra', 'Mark', 'Ashley',
  'Paul', 'Dorothy', 'Steven', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Melissa', 'George', 'Deborah',
  'Edward', 'Stephanie', 'Ronald', 'Rebecca', 'Timothy', 'Sharon', 'Jason', 'Laura',
  'Jeffrey', 'Cynthia', 'Ryan', 'Kathleen', 'Jacob', 'Amy', 'Gary', 'Shirley',
  'Nicholas', 'Angela', 'Eric', 'Helen', 'Jonathan', 'Anna', 'Stephen', 'Brenda',
  'Larry', 'Pamela', 'Justin', 'Emma', 'Scott', 'Nicole', 'Brandon', 'Samantha',
  'Benjamin', 'Katherine', 'Samuel', 'Christine', 'Frank', 'Debra', 'Gregory', 'Rachel',
  'Raymond', 'Carolyn', 'Alexander', 'Janet', 'Patrick', 'Catherine', 'Jack', 'Maria',
  'Dennis', 'Heather', 'Jerry', 'Diane', 'Tyler', 'Julie', 'Aaron', 'Joyce', 'Jose',
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
  'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
  'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
  'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey',
  'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson', 'Watson',
  'Brooks', 'Chavez', 'Wood', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes',
  'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross',
];

const skills = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'C#', 'Go',
  'AWS', 'Docker', 'Kubernetes', 'PostgreSQL', 'MongoDB', 'Redis', 'GraphQL',
  'REST APIs', 'Git', 'CI/CD', 'Agile', 'Scrum', 'HTML', 'CSS', 'Tailwind',
  'Next.js', 'Vue.js', 'Angular', 'Svelte', 'Express', 'NestJS', 'Django',
  'Flask', 'Spring Boot', '.NET', 'Laravel', 'Rails', 'iOS', 'Android',
  'React Native', 'Flutter', 'TensorFlow', 'PyTorch', 'Machine Learning',
  'Data Science', 'DevOps', 'Linux', 'Ubuntu', 'Security', 'Testing',
];

const locations = [
  'San Francisco, CA', 'New York, NY', 'Austin, TX', 'Seattle, WA', 'Denver, CO',
  'Boston, MA', 'Los Angeles, CA', 'Chicago, IL', 'Portland, OR', 'Atlanta, GA',
  'Phoenix, AZ', 'Dallas, TX', 'Miami, FL', 'Washington, DC', 'San Diego, CA',
  'Minneapolis, MN', 'Nashville, TN', 'Raleigh, NC', 'Philadelphia, PA', 'Houston, TX',
];

const employmentTypes = ['full_time', 'contract', 'freelance', 'open_to_all'];
const availabilityStatuses = ['available', 'not_available', 'employed'];

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomSkills(count: number = 5): string[] {
  const shuffled = [...skills].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.floor(Math.random() * count) + 1);
}

async function create1000Candidates() {
  console.log('=== Creating 1000 test candidates for Feature #256 ===\n');
  console.log('This will create 1000 users with candidate profiles...\n');

  const batchSize = 50;
  let created = 0;
  const targetCount = 1000;

  try {
    for (let batch = 0; batch < targetCount / batchSize; batch++) {
      console.log(`Creating batch ${batch + 1}/${targetCount / batchSize}...`);

      const usersToCreate = [];

      for (let i = 0; i < batchSize; i++) {
        const index = batch * batchSize + i;
        const firstName = getRandomItem(firstNames);
        const lastName = getRandomItem(lastNames);
        const name = `${firstName} ${lastName}`;
        const email = `feature256${index}@test.com`;
        const password = await bcrypt.hash('Password123!', 10);

        usersToCreate.push({
          name,
          email,
          passwordHash: password,
          role: 'student' as const,
          emailVerified: true,
        });
      }

      // Insert users in batch
      const insertedUsers = await db.insert(users).values(usersToCreate).returning();

      // Create candidate profiles for all users
      for (const user of insertedUsers) {
        const index = created;
        const profileSkills = getRandomSkills();
        const isStudent = Math.random() > 0.5;
        const isGraduate = isStudent && Math.random() > 0.5;

        await db.insert(candidateProfiles).values({
          userId: user.id,
          location: getRandomItem(locations),
          skills: profileSkills,
          employmentType: getRandomItem(employmentTypes),
          availabilityStatus: getRandomItem(availabilityStatuses),
          isStudent,
          isGraduate,
          about: `Experienced professional with expertise in ${profileSkills.slice(0, 3).join(', ')}. Looking for opportunities to contribute and grow.`,
        });

        created++;
        if (created % 100 === 0) {
          console.log(`  Created ${created}/${targetCount} candidates...`);
        }
      }
    }

    console.log(`\n✓ Successfully created ${created} test candidates!`);
    console.log('\nTest data details:');
    console.log(`  - Total candidates: ${created}`);
    console.log(`  - Email pattern: feature256[N]@test.com`);
    console.log(`  - Password: Password123!`);
    console.log('\nYou can now test the candidates page performance.');
    console.log('Navigate to: http://localhost:3000/candidates');

    process.exit(0);
  } catch (error) {
    console.error('\n✗ Error creating candidates:', error);
    process.exit(1);
  }
}

create1000Candidates();
