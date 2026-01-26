/**
 * Cleanup script for Feature #238 test data
 *
 * This script removes all test candidates created for feature 238 testing.
 */

async function cleanupFeature238() {
  console.log('=== Cleaning up Feature #238 test data ===\n');

  const baseUrl = 'http://localhost:3000';

  try {
    // Fetch all candidates with our test marker
    const response = await fetch(`${baseUrl}/api/candidates?page=1&limit=100`);
    const data = await response.json();

    const testCandidates = data.candidates.filter((c: any) =>
      c.name.includes('Test User 238-') || c.email.includes('test238-')
    );

    console.log(`Found ${testCandidates.length} test candidates to delete...\n`);

    // Delete each test candidate
    for (const candidate of testCandidates) {
      await fetch(`${baseUrl}/api/test/delete-candidate-238`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: candidate.id }),
      });

      console.log(`✅ Deleted: ${candidate.name} (${candidate.email})`);
    }

    console.log('\n=== Cleanup Complete ===');
  } catch (error) {
    console.error('Error during cleanup:', error);
  }
}

// Run the cleanup
cleanupFeature238();
