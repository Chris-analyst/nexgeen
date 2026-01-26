/**
 * Test script for Feature #238: Pagination during data updates
 *
 * This script creates test candidates to verify pagination handles data changes gracefully.
 */

async function testFeature238() {
  console.log('=== Testing Feature #238: Pagination during data updates ===\n');

  const baseUrl = 'http://localhost:3000';

  try {
    // Step 1: Create 20 test candidates with unique identifiers
    console.log('Step 1: Creating 20 test candidates...');
    const createPromises = [];

    for (let i = 1; i <= 20; i++) {
      const userData = {
        name: `Test User 238-${i}`,
        email: `test238-${i}@example.com`,
        password: 'password123',
        role: 'student',
      };

      const profileData = {
        location: `Test City 238-${i}`,
        skills: ['javascript', 'react'],
        employmentType: 'full_time',
        availabilityStatus: 'available',
        isStudent: true,
        isGraduate: false,
        about: `Test candidate 238-${i} for pagination testing`,
      };

      createPromises.push(
        fetch(`${baseUrl}/api/test/create-candidate-238`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userData, profileData }),
        })
      );
    }

    const createResponses = await Promise.all(createPromises);
    let successCount = 0;

    for (const response of createResponses) {
      if (response.ok) successCount++;
    }

    console.log(`✅ Created ${successCount}/20 test candidates\n`);

    // Step 2: Verify pagination with all candidates
    console.log('Step 2: Fetching page 1 (should show 9 candidates)...');
    let page1Response = await fetch(`${baseUrl}/api/candidates?page=1&limit=9`);
    let page1Data = await page1Response.json();
    console.log(`✅ Page 1: ${page1Data.candidates.length} candidates, Total: ${page1Data.pagination.totalCount}, Pages: ${page1Data.pagination.totalPages}\n`);

    // Step 3: Fetch page 2
    console.log('Step 3: Fetching page 2 (should show 9 candidates)...');
    let page2Response = await fetch(`${baseUrl}/api/candidates?page=2&limit=9`);
    let page2Data = await page2Response.json();
    console.log(`✅ Page 2: ${page2Data.candidates.length} candidates\n`);

    // Step 4: Fetch page 3
    console.log('Step 4: Fetching page 3 (should show 2 candidates)...');
    let page3Response = await fetch(`${baseUrl}/api/candidates?page=3&limit=9`);
    let page3Data = await page3Response.json();
    console.log(`✅ Page 3: ${page3Data.candidates.length} candidates\n`);

    // Step 5: Delete 5 candidates from page 1
    console.log('Step 5: Deleting 5 candidates from page 1...');
    const candidatesToDelete = page1Data.candidates.slice(0, 5).map((c: any) => c.id);

    for (const id of candidatesToDelete) {
      await fetch(`${baseUrl}/api/test/delete-candidate-238`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    }
    console.log(`✅ Deleted ${candidatesToDelete.length} candidates from page 1\n`);

    // Step 6: Re-fetch page 1 - should show updated candidates
    console.log('Step 6: Re-fetching page 1 after deletions...');
    page1Response = await fetch(`${baseUrl}/api/candidates?page=1&limit=9`);
    page1Data = await page1Response.json();
    console.log(`✅ Page 1 after deletion: ${page1Data.candidates.length} candidates, Total: ${page1Data.pagination.totalCount}, Pages: ${page1Data.pagination.totalPages}\n`);

    // Step 7: Re-fetch page 2 - should have shifted candidates
    console.log('Step 7: Re-fetching page 2 after deletions...');
    page2Response = await fetch(`${baseUrl}/api/candidates?page=2&limit=9`);
    page2Data = await page2Response.json();
    console.log(`✅ Page 2 after deletion: ${page2Data.candidates.length} candidates\n`);

    // Step 8: Verify page 3 no longer exists (or has fewer candidates)
    console.log('Step 8: Checking page 3 after deletions...');
    page3Response = await fetch(`${baseUrl}/api/candidates?page=3&limit=9`);
    page3Data = await page3Response.json();
    console.log(`✅ Page 3 after deletion: ${page3Data.candidates.length} candidates, Total pages: ${page3Data.pagination.totalPages}\n`);

    // Step 9: Verify no duplicate candidates across pages
    console.log('Step 9: Checking for duplicates across pages...');
    const allCandidates = [
      ...page1Data.candidates.map((c: any) => c.id),
      ...page2Data.candidates.map((c: any) => c.id),
      ...page3Data.candidates.map((c: any) => c.id),
    ];

    const uniqueCandidates = new Set(allCandidates);
    const hasDuplicates = allCandidates.length !== uniqueCandidates.size;

    if (hasDuplicates) {
      console.log(`❌ ERROR: Found duplicate candidates across pages!`);
    } else {
      console.log(`✅ No duplicate candidates found across ${allCandidates.length} total candidates\n`);
    }

    console.log('=== Feature #238 Test Complete ===\n');
    console.log('Summary:');
    console.log(`- Total candidates: ${page1Data.pagination.totalCount}`);
    console.log(`- Total pages: ${page1Data.pagination.totalPages}`);
    console.log(`- Page 1: ${page1Data.candidates.length} candidates`);
    console.log(`- Page 2: ${page2Data.candidates.length} candidates`);
    console.log(`- Page 3: ${page3Data.candidates.length} candidates`);
    console.log(`- Duplicates: ${hasDuplicates ? 'YES (ERROR)' : 'NO (OK)'}`);

  } catch (error) {
    console.error('Error during test:', error);
  }
}

// Run the test
testFeature238();
