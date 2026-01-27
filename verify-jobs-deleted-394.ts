import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';
import { like, or } from 'drizzle-orm';

async function verifyJobsDeleted() {
  // Query for jobs with our test marker
  const remainingJobs = await db
    .select()
    .from(jobs)
    .where(
      or(
        like(jobs.title, '%FEATURE_394_TEST%'),
        like(jobs.company, '%FEATURE_394_TEST%'),
        like(jobs.description, '%FEATURE_394_TEST%')
      )
    );

  if (remainingJobs.length === 0) {
    console.log('✓ All test jobs successfully deleted');
  } else {
    console.log('✗ Still found', remainingJobs.length, 'test jobs');
  }

  process.exit(0);
}

verifyJobsDeleted().catch(console.error);
