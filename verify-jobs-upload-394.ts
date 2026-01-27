import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';
import { like, or } from 'drizzle-orm';

async function verifyJobsUpload() {
  // Query for jobs with our test marker
  const insertedJobs = await db
    .select()
    .from(jobs)
    .where(
      or(
        like(jobs.title, '%FEATURE_394_TEST%'),
        like(jobs.company, '%FEATURE_394_TEST%'),
        like(jobs.description, '%FEATURE_394_TEST%')
      )
    );

  console.log('Found', insertedJobs.length, 'jobs with FEATURE_394_TEST marker:');

  for (const job of insertedJobs) {
    console.log('\n-------------------------------------------');
    console.log('ID:', job.id);
    console.log('Title:', job.title);
    console.log('Company:', job.company);
    console.log('Location:', job.location);
    console.log('Employment Type:', job.employmentType);
    console.log('Salary Range:', job.salaryMin, '-', job.salaryMax);
    console.log('Status:', job.status);
    console.log('Description:', job.description.substring(0, 50) + '...');
  }

  process.exit(0);
}

verifyJobsUpload().catch(console.error);
