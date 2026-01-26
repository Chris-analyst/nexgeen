/**
 * Manual test for double-click prevention on delete button
 *
 * This test:
 * 1. Navigates to admin programs page
 * 2. Finds the test program
 * 3. Rapidly clicks delete button twice
 * 4. Verifies only one confirmation dialog appears
 * 5. Verifies button shows "Deleting..." state
 */

const PROGRAM_TITLE = 'Double-Click Test Program - 1769362305166';

console.log('=== Double-Click Prevention Test ===\n');
console.log('Test Program:', PROGRAM_TITLE);
console.log('\nInstructions:');
console.log('1. Open browser to http://localhost:3000/admin/programs');
console.log('2. Login as admin (admin@nexgeen.com / admin123)');
console.log('3. Find the test program:', PROGRAM_TITLE);
console.log('4. Rapidly double-click the Delete button');
console.log('5. Verify only ONE confirmation dialog appears');
console.log('6. After confirming, verify button shows "Deleting..."');
console.log('7. Verify program is deleted');
console.log('\nExpected behavior:');
console.log('- Second click should be ignored (if already deleting)');
console.log('- Button should be disabled during deletion');
console.log('- Only one deletion should occur');
console.log('\n=== End of Test Instructions ===\n');
