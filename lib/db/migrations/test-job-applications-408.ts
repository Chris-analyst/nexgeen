import { client, db } from '../drizzle';
import { jobApplications, jobs, users } from '../schema';
import { eq } from 'drizzle-orm';

async function testJobApplicationsCRUD() {
  console.log('=== Feature #408: Test job_applications CRUD operations ===\n');

  let testJobId: string;
  let testUserId: string;
  let testApplicationId: string;

  try {
    // Step 1: Create test data (a job and a user)
    console.log('Step 1: Creating test job and user...');

    const [newJob] = await db.insert(jobs).values({
      title: 'Test Job for Feature 408',
      company: 'Test Company',
      location: 'Remote',
      employmentType: 'full_time',
      description: 'Test job description',
      requirements: 'Test requirements',
      status: 'active'
    }).returning();

    testJobId = newJob.id;
    console.log(`✓ Created test job: ${testJobId}`);

    const [newUser] = await db.insert(users).values({
      name: 'Test User for Feature 408',
      email: `test-feature-408-${Date.now()}@example.com`,
      passwordHash: 'test-hash',
      role: 'student'
    }).returning();

    testUserId = newUser.id;
    console.log(`✓ Created test user: ${testUserId}`);

    // Step 2: Create job application with authenticated user
    console.log('\nStep 2: Creating job application with authenticated user...');

    const [app1] = await db.insert(jobApplications).values({
      jobId: testJobId,
      userId: testUserId,
      applicantName: 'Test User for Feature 408',
      email: `test-feature-408-${Date.now()}@example.com`,
      resumeUrl: 'https://example.com/resume.pdf',
      coverLetter: 'This is a test cover letter for the job application.',
      status: 'pending'
    }).returning();

    testApplicationId = app1.id;
    console.log(`✓ Created application ${testApplicationId} (authenticated user)`);

    // Step 3: Create anonymous job application (user_id is null)
    console.log('\nStep 3: Creating anonymous job application...');

    const [app2] = await db.insert(jobApplications).values({
      jobId: testJobId,
      userId: null,
      applicantName: 'Anonymous Applicant',
      email: `anonymous-${Date.now()}@example.com`,
      resumeUrl: null,
      coverLetter: 'I am applying without logging in.',
      status: 'pending'
    }).returning();

    console.log(`✓ Created application ${app2.id} (anonymous)`);

    // Step 4: Query applications by job
    console.log('\nStep 4: Querying applications by job...');

    const applicationsByJob = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.jobId, testJobId));

    console.log(`✓ Found ${applicationsByJob.length} applications for job ${testJobId}`);
    applicationsByJob.forEach(app => {
      console.log(`  - ${app.applicantName} (${app.email}) - Status: ${app.status}`);
    });

    if (applicationsByJob.length !== 2) {
      console.error(`✗ Expected 2 applications, found ${applicationsByJob.length}`);
      await client.end();
      process.exit(1);
    }

    // Step 5: Query applications by user
    console.log('\nStep 5: Querying applications by user...');

    const userApplications = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.userId, testUserId));

    console.log(`✓ Found ${userApplications.length} applications for user ${testUserId}`);
    if (userApplications.length !== 1) {
      console.error(`✗ Expected 1 application for user, found ${userApplications.length}`);
      await client.end();
      process.exit(1);
    }

    // Step 6: Update application status
    console.log('\nStep 6: Updating application status...');

    await db.update(jobApplications)
      .set({ status: 'reviewed' })
      .where(eq(jobApplications.id, testApplicationId));

    const [updated] = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.id, testApplicationId));

    if (updated.status !== 'reviewed') {
      console.error(`✗ Status not updated. Expected: reviewed, Got: ${updated.status}`);
      await client.end();
      process.exit(1);
    }

    console.log(`✓ Updated application ${testApplicationId} status to: ${updated.status}`);

    // Step 7: Test all status values
    console.log('\nStep 7: Testing all status values...');

    const statuses: Array<'pending' | 'reviewed' | 'accepted' | 'rejected'> = ['pending', 'reviewed', 'accepted', 'rejected'];

    for (const status of statuses) {
      await db.insert(jobApplications).values({
        jobId: testJobId,
        userId: testUserId,
        applicantName: `Test ${status} Application`,
        email: `test-${status}-${Date.now()}@example.com`,
        status: status
      });
      console.log(`✓ Created application with status: ${status}`);
    }

    // Step 8: Query by status
    console.log('\nStep 8: Querying applications by status...');

    const pendingApps = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.status, 'pending'));

    console.log(`✓ Found ${pendingApps.length} applications with status 'pending'`);

    // Step 9: Test cascade delete (delete job → applications deleted)
    console.log('\nStep 9: Testing cascade delete...');

    const appsBeforeDelete = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.jobId, testJobId));

    console.log(`  Applications before job deletion: ${appsBeforeDelete.length}`);

    await db.delete(jobs).where(eq(jobs.id, testJobId));

    const appsAfterDelete = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.jobId, testJobId));

    console.log(`  Applications after job deletion: ${appsAfterDelete.length}`);

    if (appsAfterDelete.length !== 0) {
      console.error('✗ Cascade delete failed - applications still exist');
      await client.end();
      process.exit(1);
    }

    console.log('✓ Cascade delete works - applications removed when job deleted');

    // Step 10: Test set null delete (delete user → user_id becomes null)
    console.log('\nStep 10: Testing set null on user delete...');

    // Create a new job and application
    const [newJob2] = await db.insert(jobs).values({
      title: 'Test Job 2 for Feature 408',
      company: 'Test Company',
      location: 'Remote',
      employmentType: 'full_time',
      description: 'Test job description',
      requirements: 'Test requirements',
      status: 'active'
    }).returning();

    const [app3] = await db.insert(jobApplications).values({
      jobId: newJob2.id,
      userId: testUserId,
      applicantName: 'Test User for Feature 408',
      email: `test-${Date.now()}@example.com`,
      status: 'pending'
    }).returning();

    console.log(`  Created application ${app3.id} with user_id: ${app3.userId}`);

    // Delete the user
    await db.delete(users).where(eq(users.id, testUserId));

    // Check that user_id is now null
    const [appAfterUserDelete] = await db.select()
      .from(jobApplications)
      .where(eq(jobApplications.id, app3.id));

    if (appAfterUserDelete.userId !== null) {
      console.error(`✗ Set null failed - user_id is still: ${appAfterUserDelete.userId}`);
      await client.end();
      process.exit(1);
    }

    console.log('✓ Set null works - user_id set to null when user deleted');

    // Cleanup
    console.log('\nCleaning up test data...');
    await db.delete(jobs).where(eq(jobs.id, newJob2.id));
    await db.delete(jobApplications).where(eq(jobApplications.userId, null));
    console.log('✓ Cleanup complete');

    console.log('\n' + '='.repeat(50));
    console.log('✅ ALL CRUD TESTS PASSED!');
    console.log('='.repeat(50));
    console.log('\nTest Summary:');
    console.log('  ✓ Create application with authenticated user');
    console.log('  ✓ Create anonymous application (user_id = null)');
    console.log('  ✓ Query applications by job');
    console.log('  ✓ Query applications by user');
    console.log('  ✓ Update application status');
    console.log('  ✓ All status values work (pending, reviewed, accepted, rejected)');
    console.log('  ✓ Query by status');
    console.log('  ✓ Cascade delete: job deleted → applications deleted');
    console.log('  ✓ Set null delete: user deleted → user_id = null');
    console.log('\nFeature #408 CRUD operations verified! ✅');

    await client.end();
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    await client.end();
    process.exit(1);
  }
}

testJobApplicationsCRUD();
