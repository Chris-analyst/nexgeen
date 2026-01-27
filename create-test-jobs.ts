import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';

async function createTestJobs() {
  console.log('Creating test jobs...');

  const testJobs = [
    {
      title: 'Senior Full Stack Developer',
      company: 'TechCorp Inc.',
      location: 'Austin, TX',
      employmentType: 'full_time' as const,
      description: 'We are looking for a talented Senior Full Stack Developer to join our growing team. You will work on modern web applications using React, Node.js, and PostgreSQL.',
      requirements: '5+ years of experience in full stack development. Proficiency in React, Node.js, and TypeScript. Experience with PostgreSQL and cloud platforms.',
      salaryMin: '90000',
      salaryMax: '130000',
      applicationUrl: 'https://techcorp.com/careers/senior-fullstack',
      applicationEmail: null,
      status: 'active' as const,
    },
    {
      title: 'Frontend Developer',
      company: 'StartupXYZ',
      location: 'San Francisco, CA',
      employmentType: 'full_time' as const,
      description: 'Join our innovative startup as a Frontend Developer. Build beautiful and performant user interfaces using React and Next.js.',
      requirements: '3+ years of frontend development experience. Strong proficiency in React, Next.js, and Tailwind CSS. Experience with Framer Motion is a plus.',
      salaryMin: '100000',
      salaryMax: '150000',
      applicationUrl: null,
      applicationEmail: 'careers@startupxyz.com',
      status: 'active' as const,
    },
    {
      title: 'DevOps Engineer',
      company: 'CloudScale',
      location: 'Remote',
      employmentType: 'contract' as const,
      description: 'We are seeking a skilled DevOps Engineer to help us scale our infrastructure. Work with AWS, Kubernetes, and CI/CD pipelines.',
      requirements: '4+ years of DevOps experience. Strong knowledge of AWS, Kubernetes, Docker, and CI/CD tools. Experience with monitoring and logging systems.',
      salaryMin: '75',
      salaryMax: '95',
      applicationUrl: 'https://cloudscale.com/jobs/devops',
      applicationEmail: null,
      status: 'active' as const,
    },
    {
      title: 'UX Designer',
      company: 'DesignHub',
      location: 'New York, NY',
      employmentType: 'full_time' as const,
      description: 'Create amazing user experiences for our clients. Work closely with product teams to design intuitive and beautiful interfaces.',
      requirements: '3+ years of UX design experience. Proficiency in Figma and Adobe XD. Strong portfolio demonstrating user-centered design process.',
      salaryMin: '80000',
      salaryMax: '110000',
      applicationUrl: null,
      applicationEmail: 'design-jobs@designhub.com',
      status: 'active' as const,
    },
    {
      title: 'Backend Developer',
      company: 'DataFlow Systems',
      location: 'Chicago, IL',
      employmentType: 'full_time' as const,
      description: 'Build scalable backend services and APIs. Work with Node.js, Python, and various databases to power our data platform.',
      requirements: '4+ years of backend development experience. Proficiency in Node.js or Python. Experience with PostgreSQL, Redis, and message queues.',
      salaryMin: '95000',
      salaryMax: '125000',
      applicationUrl: 'https://dataflow.com/careers/backend-developer',
      applicationEmail: null,
      status: 'active' as const,
    },
    {
      title: 'React Native Developer',
      company: 'MobileFirst',
      location: 'Austin, TX',
      employmentType: 'freelance' as const,
      description: 'Develop cross-platform mobile applications using React Native. Work on exciting projects for various clients.',
      requirements: '2+ years of React Native experience. Strong JavaScript/TypeScript skills. Experience with iOS and Android app deployment.',
      salaryMin: '70',
      salaryMax: '90',
      applicationUrl: null,
      applicationEmail: 'freelance@mobilefirst.io',
      status: 'active' as const,
    },
    {
      title: 'Data Engineer',
      company: 'AnalyticsPro',
      location: 'Seattle, WA',
      employmentType: 'full_time' as const,
      description: 'Build and maintain data pipelines and infrastructure. Work with big data technologies to enable data-driven decision making.',
      requirements: '3+ years of data engineering experience. Proficiency in Python, SQL, and data warehousing. Experience with Spark and Airflow is a plus.',
      salaryMin: '110000',
      salaryMax: '140000',
      applicationUrl: 'https://analyticspro.com/jobs/data-engineer',
      applicationEmail: null,
      status: 'active' as const,
    },
    {
      title: 'Product Manager',
      company: 'InnovateTech',
      location: 'Boston, MA',
      employmentType: 'full_time' as const,
      description: 'Lead product strategy and roadmap for our SaaS platform. Work closely with engineering, design, and marketing teams.',
      requirements: '5+ years of product management experience. Strong analytical and communication skills. Experience with agile methodologies.',
      salaryMin: '120000',
      salaryMax: '160000',
      applicationUrl: null,
      applicationEmail: 'pm-jobs@innovatetech.com',
      status: 'active' as const,
    },
    {
      title: 'QA Engineer',
      company: 'QualityFirst',
      location: 'Denver, CO',
      employmentType: 'contract' as const,
      description: 'Ensure software quality through manual and automated testing. Develop test plans and execute test cases.',
      requirements: '2+ years of QA experience. Knowledge of testing methodologies. Experience with automation tools like Selenium or Cypress.',
      salaryMin: '65',
      salaryMax: '80',
      applicationUrl: 'https://qualityfirst.com/careers/qa-engineer',
      applicationEmail: null,
      status: 'active' as const,
    },
  ];

  for (const job of testJobs) {
    await db.insert(jobs).values(job);
    console.log(`Created job: ${job.title} at ${job.company}`);
  }

  console.log('All test jobs created successfully!');
  process.exit(0);
}

createTestJobs().catch(console.error);
