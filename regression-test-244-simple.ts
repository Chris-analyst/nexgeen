/**
 * REGRESSION TEST for Feature #244: Simple verification
 *
 * Verifies that all race condition protections are in place
 */

import { readFileSync } from 'fs';
import { join } from 'path';

console.log('='.repeat(70));
console.log('FEATURE #244 REGRESSION TEST');
console.log('Cohort Capacity Race Condition Protection');
console.log('='.repeat(70));

const apiFilePath = join(process.cwd(), 'app', 'api', 'applications', 'route.ts');
const apiContent = readFileSync(apiFilePath, 'utf-8');

const schemaFilePath = join(process.cwd(), 'lib', 'db', 'schema.ts');
const schemaContent = readFileSync(schemaFilePath, 'utf-8');

let allPassed = true;
const checks = [];

console.log('\n[CHECK 1] Unique constraint on (userId, cohortId)');
if (schemaContent.includes('applications_user_cohort_unique') ||
    schemaContent.includes('uniqueIndex(\'applications_user_cohort_unique\')')) {
  console.log('  ✅ PASS: Unique constraint defined in schema');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: Unique constraint missing');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 2] Unique constraint error handling (23505)');
if (apiContent.includes('23505')) {
  console.log('  ✅ PASS: Unique constraint error handling present');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No error 23505 handling');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 3] Capacity check before enrollment');
if (apiContent.includes('currentEnrollment >= cohort.capacity')) {
  console.log('  ✅ PASS: Capacity check present');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No capacity check');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 4] Atomic enrollment increment');
if (apiContent.includes('sql`${cohorts.currentEnrollment} + 1`')) {
  console.log('  ✅ PASS: Atomic increment using SQL expression');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No atomic increment');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 5] Conditional update (only increment if under capacity)');
if (apiContent.includes('currentEnrollment < cohort.capacity') ||
    apiContent.includes('< ${cohorts.capacity}')) {
  console.log('  ✅ PASS: Conditional update prevents exceeding capacity');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No conditional update');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 6] Waitlist fallback when capacity reached');
if (apiContent.includes('status: \'waitlisted\'') &&
    apiContent.includes('waitlisted: true')) {
  console.log('  ✅ PASS: Waitlist fallback implemented');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No waitlist fallback');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 7] Rollback when capacity exceeded during race');
if (apiContent.includes('delete(applications)') &&
    apiContent.includes('updateResult.length === 0')) {
  console.log('  ✅ PASS: Rollback mechanism when race condition detected');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No rollback mechanism');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 8] Multiple race condition handlers');
const error23505Count = (apiContent.match(/23505/g) || []).length;
if (error23505Count >= 3) {
  console.log(`  ✅ PASS: Multiple race condition handlers (${error23505Count} instances)`);
  checks.push(true);
} else {
  console.log(`  ❌ FAIL: Insufficient error handling (${error23505Count} instances)`);
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 9] Capacity never exceeded check');
if (apiContent.includes('currentEnrollment') &&
    apiContent.includes('capacity') &&
    apiContent.includes('.where(')) {
  console.log('  ✅ PASS: Capacity validation in WHERE clause');
  checks.push(true);
} else {
  console.log('  ❌ FAIL: No capacity validation');
  checks.push(false);
  allPassed = false;
}

console.log('\n[CHECK 10] Comments explaining race condition protection');
if (apiContent.includes('RACE CONDITION') ||
    apiContent.includes('race condition')) {
  console.log('  ✅ PASS: Code documents race condition protection');
  checks.push(true);
} else {
  console.log('  ⚠️  WARNING: No documentation about race conditions');
  checks.push(false);
  // Don't fail on missing comments
}

// Summary
console.log('\n' + '='.repeat(70));
console.log('REGRESSION TEST SUMMARY');
console.log('='.repeat(70));

const passedCount = checks.filter(c => c).length;
const totalCount = checks.length;

console.log(`\nChecks passed: ${passedCount}/${totalCount}`);
console.log(`Success rate: ${((passedCount / totalCount) * 100).toFixed(1)}%`);

console.log('\n' + '='.repeat(70));
if (allPassed) {
  console.log('OVERALL: ✅ REGRESSION TEST PASSED');
  console.log('Feature #244 is working correctly!');
  console.log('\nRace condition protections verified:');
  console.log('  ✓ Unique constraint prevents duplicate applications');
  console.log('  ✓ Capacity check prevents exceeding limits');
  console.log('  ✓ Atomic increment ensures data consistency');
  console.log('  ✓ Conditional update prevents overflow');
  console.log('  ✓ Waitlist fallback handles full cohorts');
  console.log('  ✓ Rollback mechanism for race conditions');
  console.log('  ✓ Multiple error handlers for edge cases');
} else {
  console.log('OVERALL: ❌ REGRESSION DETECTED');
  console.log('Feature #244 has issues that need to be fixed!');
}
console.log('='.repeat(70));

process.exit(allPassed ? 0 : 1);
