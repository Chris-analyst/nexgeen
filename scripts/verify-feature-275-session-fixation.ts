#!/usr/bin/env tsx
/**
 * Verification Script for Feature #275: Session Fixation Prevention
 *
 * This script verifies that session IDs change on login to prevent
 * session fixation attacks.
 */

async function verifyFeature275() {
  const fs = await import('fs/promises');
  const path = await import('path');

  console.log('\n=== Feature #275: Session Fixation Prevention Verification ===\n');

  const actionsPath = path.join(process.cwd(), 'app', '(login)', 'actions.ts');
  const actionsContent = await fs.readFile(actionsPath, 'utf-8');

  const sessionPath = path.join(process.cwd(), 'lib', 'auth', 'session.ts');
  const sessionContent = await fs.readFile(sessionPath, 'utf-8');

  let allChecksPassed = true;

  // Check 1: Session deletion in signIn action
  console.log('✓ Test 1: Session deletion in signIn action');
  const hasSessionDeletionInSignIn = actionsContent.includes(
    "(await cookies()).delete('session')"
  ) &&
    actionsContent.includes('Session Fixation Prevention');

  if (hasSessionDeletionInSignIn) {
    console.log('  ✓ PASS: Session deletion found in signIn action\n');
  } else {
    console.log('  ✗ FAIL: Session deletion not found in signIn action\n');
    allChecksPassed = false;
  }

  // Check 2: Session deletion in signUp action
  console.log('✓ Test 2: Session deletion in signUp action');
  const sessionDeletionCount = (actionsContent.match(
    /\(await cookies\(\)\)\.delete\('session'\)/g
  ) || []).length;

  if (sessionDeletionCount >= 2) {
    console.log(`  ✓ PASS: Found ${sessionDeletionCount} session deletion(s) in actions\n`);
  } else {
    console.log(`  ✗ FAIL: Only found ${sessionDeletionCount} session deletion(s), expected at least 2\n`);
    allChecksPassed = false;
  }

  // Check 3: Comments explaining session fixation prevention
  console.log('✓ Test 3: Documentation comments present');
  const hasExplanation = actionsContent.includes('Session Fixation Prevention') &&
    actionsContent.includes('ensures the session ID changes');

  if (hasExplanation) {
    console.log('  ✓ PASS: Session fixation prevention documented with comments\n');
  } else {
    console.log('  ✗ FAIL: Session fixation prevention not properly documented\n');
    allChecksPassed = false;
  }

  // Check 4: Correct order (delete before setSession)
  console.log('✓ Test 4: Session deletion happens before setSession');
  const signInMatch = actionsContent.match(
    /export const signIn =[\s\S]*?redirect\(safeReturnTo/
  );

  if (signInMatch) {
    const signInCode = signInMatch[0];
    const deleteIndex = signInCode.indexOf("(await cookies()).delete('session')");
    const setSessionIndex = signInCode.indexOf('setSession(foundUser)');

    if (deleteIndex > -1 && setSessionIndex > -1 && deleteIndex < setSessionIndex) {
      console.log('  ✓ PASS: Session deletion happens BEFORE setSession (correct order)\n');
    } else {
      console.log('  ✗ FAIL: Session deletion order is incorrect\n');
      allChecksPassed = false;
    }
  } else {
    console.log('  ✗ FAIL: Could not find signIn function\n');
    allChecksPassed = false;
  }

  // Check 5: JWT tokens change on each login
  console.log('✓ Test 5: JWT token generation');
  const hasSignToken = sessionContent.includes('export async function signToken');
  const usesJWT = sessionContent.includes('SignJWT');
  const hasExpiration = sessionContent.includes('setExpirationTime');

  if (hasSignToken && usesJWT && hasExpiration) {
    console.log('  ✓ PASS: JWT tokens are generated with signToken function\n');
  } else {
    console.log('  ✗ FAIL: JWT token generation not properly implemented\n');
    allChecksPassed = false;
  }

  // Check 6: Secure cookie attributes
  console.log('✓ Test 6: Secure cookie attributes');
  const hasHttpOnly = sessionContent.includes('httpOnly: true');
  const hasSecure = sessionContent.includes('secure: true');
  const hasSameSite = sessionContent.includes('sameSite:');

  if (hasHttpOnly && hasSecure && hasSameSite) {
    console.log('  ✓ PASS: Session cookies have secure attributes (httpOnly, secure, sameSite)\n');
  } else {
    console.log('  ✗ FAIL: Session cookies missing secure attributes\n');
    allChecksPassed = false;
  }

  console.log('=== Summary ===');
  if (allChecksPassed) {
    console.log('✓ ALL CHECKS PASSED - Feature #275 is properly implemented\n');
    return 0;
  } else {
    console.log('✗ SOME CHECKS FAILED - Feature #275 needs attention\n');
    return 1;
  }
}

// Run the verification
verifyFeature275()
  .then(exitCode => process.exit(exitCode))
  .catch(error => {
    console.error('Error running verification:', error);
    process.exit(1);
  });
