import { db } from './lib/db/drizzle';
import { jobs, users, jobApplications } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testJobApplicationEndpoint() {
  console.log('=== Feature #409: Job Application API Endpoint Test ===\n');

  // Step 1: Find an active job
  console.log('Step 1: Finding an active job...');
  const [activeJob] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.status, 'active'))
    .limit(1);

  if (!activeJob) {
    console.error('❌ No active jobs found in database');
    console.log('Creating a test job...');

    const [testJob] = await db
      .insert(jobs)
      .values({
        title: 'Senior Frontend Developer',
        company: 'Test Company Inc',
        location: 'Remote',
        employmentType: 'full_time',
        description: 'We are looking for a senior frontend developer to join our team.',
        requirements: '5+ years of experience with React and TypeScript',
        salaryMin: '80000',
        salaryMax: '120000',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    console.log(`✅ Created test job: ${testJob.id}`);
    activeJob = testJob;
  } else {
    console.log(`✅ Found active job: ${activeJob.id} - ${activeJob.title} at ${activeJob.company}`);
  }

  // Step 2: Find a test user
  console.log('\nStep 2: Finding a test user...');
  const [testUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test-feature-409@example.com'))
    .limit(1);

  let userToUse = testUser;

  if (!testUser) {
    console.log('Creating test user...');
    const { hashPassword } = await import('./lib/auth/session');

    const [newUser] = await db
      .insert(users)
      .values({
        email: 'test-feature-409@example.com',
        passwordHash: await hashPassword('password123'),
        name: 'Test User 409',
        role: 'student',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    console.log(`✅ Created test user: ${newUser.id}`);
    userToUse = newUser;
  } else {
    console.log(`✅ Found test user: ${testUser.id} - ${testUser.name}`);
  }

  // Step 3: Clean up any existing applications
  console.log('\nStep 3: Cleaning up existing test applications...');
  const deletedApps = await db
    .delete(jobApplications)
    .where(eq(jobApplications.userId, userToUse.id))
    .returning();

  if (deletedApps.length > 0) {
    console.log(`✅ Deleted ${deletedApps.length} existing applications`);
  } else {
    console.log('✅ No existing applications to clean up');
  }

  // Step 4: Get a valid JWT token for the user
  console.log('\nStep 4: Generating JWT token for test user...');
  const { signToken } = await import('./lib/auth/session');

  const token = await signToken({
    user: {
      id: userToUse.id,
      role: userToUse.role || 'student',
    },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  console.log(`✅ Generated JWT token (first 50 chars): ${token.substring(0, 50)}...`);

  // Step 5: Test the endpoint with authentication
  console.log('\nStep 5: Testing POST /api/jobs/[id]/apply with authentication...');

  const response = await fetch(`http://localhost:3000/api/jobs/${activeJob.id}/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `session=${token}`,
    },
    body: JSON.stringify({
      applicantName: 'Test Applicant 409',
      email: 'test-feature-409@example.com',
      resumeUrl: 'https://example.com/resume.pdf',
      coverLetter: 'This is a test cover letter for Feature #409',
    }),
  });

  const responseBody = await response.json();
  console.log(`Response status: ${response.status}`);
  console.log(`Response body:`, JSON.stringify(responseBody, null, 2));

  if (response.status === 201 && responseBody.success) {
    console.log('✅ PASS: Application submitted successfully');

    // Verify the application was created
    const [createdApp] = await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.id, responseBody.applicationId))
      .limit(1);

    if (createdApp) {
      console.log('✅ PASS: Application record found in database');
      console.log(`   - Application ID: ${createdApp.id}`);
      console.log(`   - Applicant Name: ${createdApp.applicantName}`);
      console.log(`   - Email: ${createdApp.email}`);
      console.log(`   - Status: ${createdApp.status}`);
      console.log(`   - Cover Letter: ${createdApp.coverLetter}`);
    } else {
      console.log('❌ FAIL: Application record not found in database');
    }
  } else {
    console.log('❌ FAIL: Application submission failed');
  }

  // Step 6: Test duplicate application prevention
  console.log('\nStep 6: Testing duplicate application prevention...');

  const duplicateResponse = await fetch(`http://localhost:3000/api/jobs/${activeJob.id}/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `session=${token}`,
    },
    body: JSON.stringify({
      applicantName: 'Test Applicant 409',
      email: 'test-feature-409@example.com',
    }),
  });

  const duplicateBody = await duplicateResponse.json();
  console.log(`Response status: ${duplicateResponse.status}`);
  console.log(`Response body:`, JSON.stringify(duplicateBody, null, 2));

  if (duplicateResponse.status === 409) {
    console.log('✅ PASS: Duplicate application prevented');
  } else {
    console.log('❌ FAIL: Duplicate application should return 409');
  }

  // Step 7: Test without authentication
  console.log('\nStep 7: Testing without authentication...');

  const unauthResponse = await fetch(`http://localhost:3000/api/jobs/${activeJob.id}/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      applicantName: 'Unauthenticated User',
      email: 'unauth@example.com',
    }),
  });

  const unauthBody = await unauthResponse.json();
  console.log(`Response status: ${unauthResponse.status}`);
  console.log(`Response body:`, JSON.stringify(unauthBody, null, 2));

  if (unauthResponse.status === 401 && unauthBody.redirectTo) {
    console.log('✅ PASS: Unauthenticated request returns 401 with redirect URL');
    console.log(`   Redirect URL: ${unauthBody.redirectTo}`);
  } else {
    console.log('❌ FAIL: Unauthenticated request should return 401 with redirect');
  }

  // Step 8: Test with non-existent job
  console.log('\nStep 8: Testing with non-existent job ID...');

  const notFoundResponse = await fetch(`http://localhost:3000/api/jobs/00000000-0000-0000-0000-000000000000/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `session=${token}`,
    },
    body: JSON.stringify({
      applicantName: 'Test Applicant',
      email: 'test@example.com',
    }),
  });

  const notFoundBody = await notFoundResponse.json();
  console.log(`Response status: ${notFoundResponse.status}`);
  console.log(`Response body:`, JSON.stringify(notFoundBody, null, 2));

  if (notFoundResponse.status === 404) {
    console.log('✅ PASS: Non-existent job returns 404');
  } else {
    console.log('❌ FAIL: Non-existent job should return 404');
  }

  console.log('\n=== Test Complete ===');

  // Cleanup
  console.log('\nCleaning up test data...');
  await db.delete(jobApplications).where(eq(jobApplications.userId, userToUse.id));
  console.log('✅ Cleanup complete');

  process.exit(0);
}

testJobApplicationEndpoint().catch((error) => {
  console.error('Test failed:', error);
  process.exit(1);
});
