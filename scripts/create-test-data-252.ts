import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import bcrypt from 'bcryptjs';

/**
 * Create test data for Feature #252: Export format validation
 *
 * This creates candidates with special characters and edge cases:
 * - Commas in names
 * - Quotes in descriptions
 * - Newlines in text
 * - Special Unicode characters
 * - Empty fields
 * - Very long text
 */

async function createTestData252() {
  console.log('Creating test data for Feature #252: Export format validation...\n');

  const testCandidates = [
    {
      email: 'test-252-comma@example.com',
      password: 'Test1234!',
      name: 'Test, User, With, Commas',
      location: 'New York, NY, USA',
      skills: ['JavaScript', 'React', 'Node.js'],
      employmentType: 'full_time' as const,
      availabilityStatus: 'available' as const,
      isStudent: true,
      isGraduate: false,
      about: 'Developer with expertise in web technologies. Loves coding, building, and deploying applications.',
    },
    {
      email: 'test-252-quotes@example.com',
      password: 'Test1234!',
      name: 'Test "Quotes" User',
      location: 'San Francisco "Bay Area" CA',
      skills: ['Python', 'Django', 'PostgreSQL'],
      employmentType: 'contract' as const,
      availabilityStatus: 'not_available' as const,
      isStudent: false,
      isGraduate: true,
      about: 'I specialize in "Python" development with "Django" framework. Experience with "PostgreSQL" databases.',
    },
    {
      email: 'test-252-newlines@example.com',
      password: 'Test1234!',
      name: 'Test\nNewline\nUser',
      location: 'Austin\nTX\nUSA',
      skills: ['Java', 'Spring Boot'],
      employmentType: 'freelance' as const,
      availabilityStatus: 'available' as const,
      isStudent: true,
      isGraduate: true,
      about: 'Line 1\nLine 2\nLine 3\nMulti-line description here.',
    },
    {
      email: 'test-252-unicode@example.com',
      password: 'Test1234!',
      name: '张伟 李明 王芳',  // Chinese characters
      location: '北京 中国',
      skills: ['TypeScript', 'Angular', '日本語', '한국어'],  // Mixed languages
      employmentType: 'open_to_all' as const,
      availabilityStatus: 'employed' as const,
      isStudent: false,
      isGraduate: false,
      about: 'Developer with émojis 🎉 and spëcial çharacters: café, naïve, résumé',
    },
    {
      email: 'test-252-mixed@example.com',
      password: 'Test1234!',
      name: 'Test "Mixed, Special" User',
      location: 'Seattle, WA "Evergreen State"',
      skills: ['Go', 'Kubernetes', 'AWS'],
      employmentType: 'full_time' as const,
      availabilityStatus: 'available' as const,
      isStudent: true,
      isGraduate: false,
      about: 'Expert in "cloud, native" technologies.\nMulti-line\nWith "quotes" and, commas.',
    },
    {
      email: 'test-252-empty@example.com',
      password: 'Test1234!',
      name: '',  // Empty name
      location: '',  // Empty location
      skills: [],  // Empty skills
      employmentType: 'full_time' as const,
      availabilityStatus: 'available' as const,
      isStudent: false,
      isGraduate: false,
      about: '',  // Empty about
    },
    {
      email: 'test-252-long@example.com',
      password: 'Test1234!',
      name: 'A'.repeat(99),  // Very long name (max 100)
      location: 'B'.repeat(100),  // Location has 100 char limit
      skills: ['Skill1', 'Skill2', 'Skill3', 'Skill4', 'Skill5'],
      employmentType: 'contract' as const,
      availabilityStatus: 'available' as const,
      isStudent: true,
      isGraduate: true,
      about: 'C'.repeat(500),  // Very long description (about is text field, no limit)
    },
  ];

  const userIds: string[] = [];

  for (const candidate of testCandidates) {
    // Hash password
    const hashedPassword = await bcrypt.hash(candidate.password, 10);

    // Create user
    const [user] = await db.insert(users).values({
      email: candidate.email,
      passwordHash: hashedPassword,
      name: candidate.name || 'Unknown',  // Fallback for empty name
      role: 'student',
    }).returning();

    // Create candidate profile
    await db.insert(candidateProfiles).values({
      userId: user.id,
      location: candidate.location || null,
      skills: candidate.skills,
      employmentType: candidate.employmentType,
      availabilityStatus: candidate.availabilityStatus,
      isStudent: candidate.isStudent,
      isGraduate: candidate.isGraduate,
      about: candidate.about || null,
    });

    userIds.push(user.id);
    console.log(`✓ Created test candidate: ${candidate.email}`);
    console.log(`  Name: ${candidate.name || '(empty)'}`);
    console.log(`  Special chars: ${candidate.name?.includes(',') ? 'commas' : ''} ${candidate.name?.includes('"') ? 'quotes' : ''} ${candidate.name?.includes('\n') ? 'newlines' : ''}`);
    console.log('');
  }

  console.log('\n========================================');
  console.log('TEST DATA CREATION COMPLETE');
  console.log('========================================');
  console.log(`Total test candidates created: ${userIds.length}`);
  console.log('\nUser IDs created:');
  userIds.forEach((id, index) => {
    console.log(`  ${index + 1}. ${id}`);
  });

  return userIds;
}

// Execute if run directly
if (require.main === module) {
  createTestData252()
    .then(() => {
      console.log('\n✓ Test data creation completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n✗ Error creating test data:', error);
      process.exit(1);
    });
}

export { createTestData252 };
