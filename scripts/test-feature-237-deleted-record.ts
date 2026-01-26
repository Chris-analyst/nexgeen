/**
 * Test Feature #237: Viewing deleted record handling
 *
 * This test simulates the scenario where:
 * 1. Admin opens program edit page in Tab A
 * 2. Admin deletes the same program in Tab B
 * 3. Admin returns to Tab A and attempts to edit
 * 4. Should show "Program not found" or redirect gracefully
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testDeletedRecordHandling() {
  console.log('=== Feature #237 Test: Deleted Record Handling ===\n');

  // Step 1: Create a test program
  console.log('Step 1: Creating test program...');
  const [testProgram] = await db
    .insert(programs)
    .values({
      title: 'Feature 237 Test Program',
      description: 'This program tests deleted record handling',
      thumbnailUrl: 'https://example.com/thumb.jpg',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isFeatured: false,
      isPublished: true,
      whatsIncluded: [],
    })
    .returning();

  console.log(`✓ Created program: ${testProgram.id}`);
  console.log(`  Title: ${testProgram.title}`);
  console.log(`  URL: http://localhost:3000/admin/programs/${testProgram.id}/edit\n`);

  // Step 2: Verify program exists via API
  console.log('Step 2: Verifying program exists via API...');
  const response = await fetch(`http://localhost:3000/api/programs/${testProgram.id}`);
  console.log(`✓ GET /api/programs/${testProgram.id}`);
  console.log(`  Status: ${response.status}`);
  const data = await response.json();
  console.log(`  Response: ${JSON.stringify(data, null, 2)}\n`);

  // Step 3: Simulate deletion (what would happen in Tab B)
  console.log('Step 3: Simulating deletion (Tab B action)...');
  console.log('  In real scenario: Admin clicks Delete button in Tab B');
  console.log('  This would call DELETE /api/programs/${testProgram.id}');
  console.log('  For this test, we will NOT delete yet, to simulate the state\n');

  // Step 4: Test what happens when program is deleted
  console.log('Step 4: Now deleting the program...');
  await db.delete(programs).eq(eq(programs.id, testProgram.id));
  console.log(`✓ Deleted program from database\n`);

  // Step 5: Try to fetch the deleted program
  console.log('Step 5: Attempting to fetch deleted program (Tab A scenario)...');
  const deletedResponse = await fetch(`http://localhost:3000/api/programs/${testProgram.id}`);
  console.log(`✓ GET /api/programs/${testProgram.id}`);
  console.log(`  Status: ${deletedResponse.status}`);
  const deletedData = await deletedResponse.json();
  console.log(`  Response: ${JSON.stringify(deletedData, null, 2)}\n`);

  // Step 6: Try to update the deleted program
  console.log('Step 6: Attempting to update deleted program...');
  try {
    const updateResponse = await fetch(`http://localhost:3000/api/programs/${testProgram.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Updated Title',
        description: 'This should fail',
      }),
    });
    console.log(`✓ PATCH /api/programs/${testProgram.id}`);
    console.log(`  Status: ${updateResponse.status}`);
    const updateData = await updateResponse.json();
    console.log(`  Response: ${JSON.stringify(updateData, null, 2)}\n`);
  } catch (error) {
    console.log(`  Error: ${error}\n`);
  }

  console.log('=== Test Complete ===\n');
  console.log('Expected Behaviors:');
  console.log('1. GET deleted program → 404 status with "Program not found" message');
  console.log('2. PATCH deleted program → 404 status with "Program not found" message');
  console.log('3. Edit page should show "Program not found" with back button');
  console.log('4. No app crash or console errors');
  console.log('5. Graceful error handling throughout\n');

  console.log('Manual Browser Test Steps:');
  console.log('1. Open http://localhost:3000/admin/programs');
  console.log('2. Create a new program (note its ID)');
  console.log('3. Open the edit page in Tab A');
  console.log('4. Open the programs list in Tab B');
  console.log('5. Delete the program in Tab B');
  console.log('6. Return to Tab A');
  console.log('7. Try to edit and save changes');
  console.log('8. Verify "Program not found" message appears');
  console.log('9. Verify no crash, graceful handling\n');

  // Clean up
  console.log('Note: Program was already deleted for this test.');
  console.log('Program ID for reference:', testProgram.id);
}

testDeletedRecordHandling().catch(console.error);
