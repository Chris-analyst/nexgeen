import { db } from './lib/db/drizzle';
import { jobs } from './lib/db/schema';

async function testJobsTable() {
  try {
    console.log('Testing jobs table with sample data...');

    // Insert a test job
    const testJob = {
      title: 'Senior CAD Designer',
      company: 'TechCorp Inc.',
      location: 'San Francisco, CA',
      employmentType: 'full_time' as const,
      description: 'We are looking for an experienced CAD designer to join our team.',
      requirements: '5+ years of experience with AutoCAD and SolidWorks.',
      salaryMin: '80000.00',
      salaryMax: '120000.00',
      applicationUrl: 'https://techcorp.com/apply',
      status: 'active' as const,
    };

    const insertedJob = await db.insert(jobs).values(testJob).returning();
    console.log('\n✅ Test job inserted successfully!\n');
    console.log('Job ID:', insertedJob[0].id);
    console.log('Title:', insertedJob[0].title);
    console.log('Company:', insertedJob[0].company);
    console.log('Status:', insertedJob[0].status);

    // Query the job back
    const queriedJobs = await db.select().from(jobs).limit(1);
    console.log('\n✅ Job queried successfully!\n');
    console.log('Found', queriedJobs.length, 'job(s)');

    // Clean up test data
    await db.delete(jobs).where(eq(jobs.id, insertedJob[0].id));
    console.log('\n✅ Test data cleaned up successfully!\n');

    console.log('🎉 All tests passed! The jobs table is ready for use.\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Need to import eq for the delete operation
import { eq } from 'drizzle-orm';
testJobsTable();
