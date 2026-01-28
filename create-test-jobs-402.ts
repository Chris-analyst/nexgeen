import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';

async function createTestJobs() {
  console.log('Creating test jobs for Feature #402...');

  const testJobs = [
    {
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      location: 'San Francisco, CA',
      employmentType: 'full_time' as const,
      description: 'We are looking for a senior software engineer to join our team.',
      requirements: '5+ years of experience in software development',
      status: 'active' as const,
    },
    {
      title: 'Product Designer',
      company: 'Design Studio',
      location: 'Remote',
      employmentType: 'contract' as const,
      description: 'Design beautiful user interfaces for our clients.',
      requirements: '3+ years of UI/UX experience',
      status: 'active' as const,
    },
    {
      title: 'Frontend Developer',
      company: 'Web Solutions Inc',
      location: 'New York, NY',
      employmentType: 'full_time' as const,
      description: 'Build responsive web applications using React and Next.js.',
      requirements: '3+ years of frontend development experience',
      status: 'closed' as const,
    },
    {
      title: 'DevOps Engineer',
      company: 'Cloud Systems',
      location: 'Austin, TX',
      employmentType: 'full_time' as const,
      description: 'Manage cloud infrastructure and CI/CD pipelines.',
      requirements: 'Experience with AWS, Docker, and Kubernetes',
      status: 'active' as const,
    },
    {
      title: 'Data Analyst',
      company: 'Analytics Pro',
      location: 'Chicago, IL',
      employmentType: 'contract' as const,
      description: 'Analyze data and create reports for business insights.',
      requirements: 'Strong SQL and Python skills',
      status: 'active' as const,
    },
  ];

  try {
    for (const job of testJobs) {
      await db.insert(jobs).values(job);
      console.log(`✓ Created: ${job.title} at ${job.company}`);
    }
    console.log('\n✅ Successfully created 5 test jobs');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test jobs:', error);
    process.exit(1);
  }
}

createTestJobs();
