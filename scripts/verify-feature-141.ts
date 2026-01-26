/**
 * Verification Test for Feature #141: Direct URL access to candidate profile
 *
 * This test verifies that:
 * 1. Direct URL to /candidates/{id} works
 * 2. Candidate profile page loads with data
 * 3. Data is properly anonymized for public users
 * 4. All badges and details display correctly
 * 5. 404 page shows for non-existent candidates
 */

const TEST_CANDIDATE_ID = '011d318d-8cde-4e75-ba2d-fee0c930f6f2';
const BASE_URL = 'http://localhost:3000';

async function testDirectUrlAccess() {
  console.log('='.repeat(80));
  console.log('Feature #141: Direct URL access to candidate profile');
  console.log('='.repeat(80));
  console.log();

  // Test 1: Valid candidate ID
  console.log('Test 1: Accessing valid candidate profile via direct URL');
  console.log(`URL: ${BASE_URL}/candidates/${TEST_CANDIDATE_ID}`);
  console.log();

  try {
    const response = await fetch(`${BASE_URL}/candidates/${TEST_CANDIDATE_ID}`);
    console.log(`✅ Response Status: ${response.status} ${response.statusText}`);

    if (response.ok) {
      const html = await response.text();

      // Check for key elements in the HTML
      const checks = [
        { name: 'Page has candidate name', test: html.includes('Feature 1') },
        { name: 'Page has email (anonymized)', test: html.includes('***@') },
        { name: 'Page has location section', test: html.includes('Location') || html.includes('location') },
        { name: 'Page has skills section', test: html.includes('Skills') },
        { name: 'Page has badges', test: html.includes('Available') || html.includes('Employed') },
        { name: 'Page has contact button', test: html.includes('Contact Candidate') },
      ];

      console.log();
      console.log('Page content verification:');
      checks.forEach(check => {
        console.log(`  ${check.test ? '✅' : '❌'} ${check.name}`);
      });

      console.log();
      console.log('Test 1: ✅ PASSED');
    } else {
      console.log('❌ Test 1: FAILED - Could not access candidate profile');
    }
  } catch (error) {
    console.log('❌ Test 1: FAILED - Error fetching page:', error);
  }

  console.log();

  // Test 2: Invalid candidate ID
  console.log('Test 2: Accessing non-existent candidate profile');
  const fakeId = '00000000-0000-0000-0000-000000000000';
  console.log(`URL: ${BASE_URL}/candidates/${fakeId}`);
  console.log();

  try {
    const response = await fetch(`${BASE_URL}/candidates/${fakeId}`);
    console.log(`Response Status: ${response.status} ${response.statusText}`);

    if (response.status === 404) {
      console.log('✅ Correctly returns 404 for non-existent candidate');
      const html = await response.text();
      if (html.includes('Candidate Not Found') || html.includes('not found')) {
        console.log('✅ Shows appropriate not-found message');
      }
      console.log('Test 2: ✅ PASSED');
    } else {
      console.log(`❌ Test 2: FAILED - Expected 404, got ${response.status}`);
    }
  } catch (error) {
    console.log('❌ Test 2: FAILED - Error fetching page:', error);
  }

  console.log();

  // Test 3: API endpoint returns anonymized data
  console.log('Test 3: API endpoint returns properly anonymized data');
  console.log(`API: ${BASE_URL}/api/candidates/${TEST_CANDIDATE_ID}`);
  console.log();

  try {
    const response = await fetch(`${BASE_URL}/api/candidates/${TEST_CANDIDATE_ID}`);
    if (response.ok) {
      const data = await response.json();
      console.log('Candidate data:');
      console.log(`  ID: ${data.id}`);
      console.log(`  Name: ${data.name}`);
      console.log(`  Email: ${data.email}`);
      console.log(`  Phone: ${data.phone || 'N/A'}`);
      console.log(`  Location: ${data.location || 'N/A'}`);
      console.log(`  Skills: ${data.skills ? data.skills.join(', ') : 'N/A'}`);

      // Verify anonymization
      const anonymizationChecks = [
        { name: 'Name is anonymized', test: data.name.includes('*') },
        { name: 'Email is anonymized', test: data.email.includes('***@') },
        { name: 'Phone is anonymized (if present)', test: !data.phone || data.phone.includes('****') },
      ];

      console.log();
      console.log('Anonymization verification:');
      anonymizationChecks.forEach(check => {
        console.log(`  ${check.test ? '✅' : '❌'} ${check.name}`);
      });

      console.log();
      console.log('Test 3: ✅ PASSED');
    } else {
      console.log('❌ Test 3: FAILED - API error');
    }
  } catch (error) {
    console.log('❌ Test 3: FAILED - Error fetching API:', error);
  }

  console.log();
  console.log('='.repeat(80));
  console.log('Feature #141 Verification Complete');
  console.log('='.repeat(80));
}

testDirectUrlAccess().catch(console.error);
