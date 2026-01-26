import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

// Generate 100 test programs with diverse data
const generate100Programs = () => {
  const programTypes = ['self_paced', 'instructor_led', 'both'];
  const techStacks = [
    'React', 'Vue', 'Angular', 'Node.js', 'Python', 'Java', 'Go',
    'Rust', 'TypeScript', 'JavaScript', 'C++', 'C#', 'PHP', 'Ruby',
    'Swift', 'Kotlin', 'Dart', 'Flutter', 'AWS', 'Azure', 'GCP',
    'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Jenkins', 'Git',
    'Linux', 'MongoDB', 'PostgreSQL', 'Redis', 'GraphQL', 'REST API',
    'Machine Learning', 'Data Science', 'DevOps', 'Cybersecurity'
  ];

  const descriptions = [
    'Master the fundamentals of {tech} with hands-on projects',
    'Learn {tech} from industry experts with real-world examples',
    'Comprehensive {tech} training for beginners and professionals',
    'Advanced {tech} concepts and best practices',
    'Build production-ready applications with {tech}',
    'Deep dive into {tech} architecture and design patterns',
    'Complete {tech} developer course with certification'
  ];

  const whatsIncludedOptions = [
    ['Video lectures', 'Hands-on projects', 'Certificate of completion', 'Lifetime access'],
    ['Live sessions', 'Assignments', 'Mentorship', 'Job placement support'],
    ['Interactive exercises', 'Quizzes', 'Final project', 'Career guidance'],
    ['Comprehensive curriculum', 'Practice tests', 'Code reviews', 'Community access'],
    ['Self-paced learning', 'Downloadable resources', 'Mobile access', 'Forum support']
  ];

  const programs100 = [];

  for (let i = 1; i <= 100; i++) {
    const tech = techStacks[Math.floor(Math.random() * techStacks.length)];
    const type = programTypes[Math.floor(Math.random() * programTypes.length)];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)].replace('{tech}', tech);
    const whatsIncluded = whatsIncludedOptions[Math.floor(Math.random() * whatsIncludedOptions.length)];

    const selfPacedPrice = (Math.random() * 500 + 99).toFixed(2);
    const instructorLedPrice = (parseFloat(selfPacedPrice) * 1.5 + 200).toFixed(2);

    programs100.push({
      title: `${tech} Training Program #${i}`,
      description,
      type,
      selfPacedPrice,
      instructorLedPrice,
      isPublished: true,
      isFeatured: i <= 10, // First 10 are featured
      durationWeeks: Math.floor(Math.random() * 12) + 4,
      difficulty: (['beginner', 'intermediate', 'advanced'] as const)[Math.floor(Math.random() * 3)],
      whatsIncluded,
      thumbnailUrl: '', // Empty for now - will use gradient placeholder
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  return programs100;
};

async function main() {
  console.log('Generating 100 test programs...');

  const programs100 = generate100Programs();

  console.log(`Generated ${programs100.length} programs`);

  // Batch insert for efficiency
  const batchSize = 10;
  for (let i = 0; i < programs100.length; i += batchSize) {
    const batch = programs100.slice(i, i + batchSize);
    await db.insert(programs).values(batch);
    console.log(`Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(programs100.length / batchSize)}`);
  }

  console.log('✅ Successfully created 100 programs');
}

main()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
