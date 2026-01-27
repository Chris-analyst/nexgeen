import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';
import { like, or } from 'drizzle-orm';

async function cleanupJobsUpload() {
  // Delete jobs with our test marker
  const deletedJobs = await db
    .delete(jobs)
    .where(
      or(
        like(jobs.title, '%FEATURE_394_TEST%'),
        like(jobs.company, '%FEATURE_394_TEST%'),
        like(jobs.description, '%FEATURE_394_TEST%')
      )
    )
    .returning();

  console.log('Deleted', deletedJobs.length, 'test jobs');
  process.exit(0);
}

cleanupJobsUpload().catch(console.error);
