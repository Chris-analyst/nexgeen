/**
 * MCP Browser Verification Test for Feature #141
 * Direct URL access to candidate profile
 */

async function verifyFeature141() {
  console.log('='.repeat(80));
  console.log('Feature #141 Verification: Direct URL access to candidate profile');
  console.log('='.repeat(80));
  console.log();

  const TEST_CANDIDATE_ID = '011d318d-8cde-4e75-ba2d-fee0c930f6f2';
  const BASE_URL = 'http://localhost:3000';

  // Test 1: Navigate directly to candidate profile URL
  console.log('Test 1: Direct URL navigation to candidate profile');
  console.log(`URL: ${BASE_URL}/candidates/${TEST_CANDIDATE_ID}`);
  console.log();

  try {
    await page.goto(`${BASE_URL}/candidates/${TEST_CANDIDATE_ID}`);
    await page.waitForLoadState('networkidle');

    const snapshot = await page.snapshot();
    console.log('Page loaded successfully');
    console.log();

    // Check for key elements
    const checks = [
      { name: 'Anonymized name visible', test: snapshot.includes('Feature U***') },
      { name: 'Anonymized email visible', test: snapshot.includes('f***@example.com') },
      { name: 'Location shown', test: snapshot.includes('Austin, TX') },
      { name: 'Skills section present', test: snapshot.includes('Skills') },
      { name: 'Skills displayed', test: snapshot.includes('react') && snapshot.includes('typescript') },
      { name: 'Available badge', test: snapshot.includes('Available') },
      { name: 'Full-time badge', test: snapshot.includes('Full-time') },
      { name: 'Student badge', test: snapshot.includes('Student') },
      { name: 'Contact Candidate button', test: snapshot.includes('Contact Candidate') },
      { name: 'Save to Favorites button', test: snapshot.includes('Save to Favorites') },
    ];

    console.log('Content verification:');
    checks.forEach(check => {
      console.log(`  ${check.test ? '✅' : '❌'} ${check.name}`);
    });

    const allPassed = checks.every(c => c.test);
    console.log();
    if (allPassed) {
      console.log('Test 1: ✅ PASSED');
    } else {
      console.log('Test 1: ❌ FAILED - Some checks failed');
    }
  } catch (error) {
    console.log('Test 1: ❌ FAILED - Error:', error);
  }

  console.log();

  // Test 2: Verify 404 for non-existent candidate
  console.log('Test 2: 404 page for non-existent candidate');
  const fakeId = '00000000-0000-0000-0000-000000000000';
  console.log(`URL: ${BASE_URL}/candidates/${fakeId}`);
  console.log();

  try {
    await page.goto(`${BASE_URL}/candidates/${fakeId}`);
    await page.waitForLoadState('networkidle');

    const snapshot = await page.snapshot();

    const checks = [
      { name: 'Shows not found message', test: snapshot.includes('Candidate Not Found') },
      { name: 'Has "Browse All Candidates" link', test: snapshot.includes('Browse All Candidates') },
    ];

    console.log('404 page verification:');
    checks.forEach(check => {
      console.log(`  ${check.test ? '✅' : '❌'} ${check.name}`);
    });

    const allPassed = checks.every(c => c.test);
    console.log();
    if (allPassed) {
      console.log('Test 2: ✅ PASSED');
    } else {
      console.log('Test 2: ❌ FAILED');
    }
  } catch (error) {
    console.log('Test 2: ❌ FAILED - Error:', error);
  }

  console.log();

  // Test 3: Verify API returns anonymized data
  console.log('Test 3: API endpoint returns anonymized data');
  console.log(`API: ${BASE_URL}/api/candidates/${TEST_CANDIDATE_ID}`);
  console.log();

  try {
    const response = await page.request.get(`${BASE_URL}/api/candidates/${TEST_CANDIDATE_ID}`);
    const data = await response.json();

    console.log('API Response:');
    console.log(`  ID: ${data.id}`);
    console.log(`  Name: ${data.name}`);
    console.log(`  Email: ${data.email}`);
    console.log(`  Phone: ${data.phone || 'N/A'}`);
    console.log();

    const checks = [
      { name: 'Name anonymized (contains *)', test: data.name.includes('*') },
      { name: 'Email anonymized (contains ***)', test: data.email.includes('***@') },
      { name: 'Phone anonymized (if present)', test: !data.phone || data.phone.includes('****') },
      { name: 'Location visible', test: data.location === 'Austin, TX' },
      { name: 'Skills array present', test: Array.isArray(data.skills) && data.skills.length > 0 },
      { name: 'Employment type present', test: !!data.employmentType },
      { name: 'Availability status present', test: !!data.availabilityStatus },
      { name: 'Student badge correct', test: data.isStudent === true },
      { name: 'Graduate badge correct', test: data.isGraduate === false },
    ];

    console.log('API data verification:');
    checks.forEach(check => {
      console.log(`  ${check.test ? '✅' : '❌'} ${check.name}`);
    });

    const allPassed = checks.every(c => c.test);
    console.log();
    if (allPassed) {
      console.log('Test 3: ✅ PASSED');
    } else {
      console.log('Test 3: ❌ FAILED');
    }
  } catch (error) {
    console.log('Test 3: ❌ FAILED - Error:', error);
  }

  console.log();
  console.log('='.repeat(80));
  console.log('Feature #141 Verification Complete');
  console.log('='.repeat(80));
}

verifyFeature141().catch(console.error);
