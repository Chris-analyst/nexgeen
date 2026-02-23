import { db } from '../lib/db/drizzle';
import { jobs } from '../lib/db/schema';

async function diagnoseJobs() {
  console.log('='.repeat(70));
  console.log('Jobs Database Diagnostics');
  console.log('='.repeat(70));
  console.log('');

  try {
    // Check if we can connect to the database
    console.log('✓ Connected to database');
    console.log('');

    // Get all jobs (no filter)
    const allJobs = await db.select().from(jobs);

    console.log(`Total jobs in database: ${allJobs.length}`);
    console.log('');

    if (allJobs.length === 0) {
      console.log('⚠️  WARNING: No jobs found in database!');
      console.log('');
      console.log('This is why the job board page is not loading any jobs.');
      console.log('');
      console.log('Possible solutions:');
      console.log('1. Add jobs to the database via the admin panel');
      console.log('2. Use a seed script to populate sample jobs');
      console.log('3. Check if jobs table exists in the database');
    } else {
      console.log('Jobs found:');
      console.log('-'.repeat(70));

      allJobs.forEach((job, index) => {
        console.log(`${index + 1}. ${job.title}`);
        console.log(`   Company: ${job.company}`);
        console.log(`   Location: ${job.location}`);
        console.log(`   Status: ${job.status}`);
        console.log(`   Employment Type: ${job.employmentType}`);
        console.log(`   Created: ${job.createdAt}`);
        console.log('');
      });

      // Check for active jobs
      const activeJobs = allJobs.filter(job => job.status === 'active');
      console.log(`Active jobs: ${activeJobs.length}`);

      if (activeJobs.length === 0) {
        console.log('');
        console.log('⚠️  WARNING: No active jobs found!');
        console.log('All jobs in the database have a non-active status.');
        console.log('');
        console.log('Solution: Update job status to "active" for jobs that should be displayed.');
      }
    }

  } catch (error) {
    console.error('✗ Error accessing database:', error);
    console.error('');
    console.error('Possible issues:');
    console.error('1. Database connection failed');
    console.error('2. Jobs table does not exist');
    console.error('3. Database permissions issue');
  }

  console.log('');
  console.log('='.repeat(70));
}

diagnoseJobs()
  .then(() => {
    console.log('Diagnostics complete.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
