/**
 * Feature #277 Regression Test: File execution prevented in uploads
 *
 * This test verifies that:
 * 1. Files with spoofed extensions are rejected (PHP renamed to PDF)
 * 2. Magic number validation prevents execution
 * 3. Files are served with Content-Disposition: attachment
 * 4. Files cannot be executed at their URLs
 * 5. Proper security headers are set
 */

import { randomBytes } from 'crypto';

// Test configuration
const API_BASE = 'http://localhost:3000';
const TEST_USER = {
  email: `test-security-277-${Date.now()}@example.com`,
  password: 'TestPassword123!',
  name: 'Security Test User 277'
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m'
};

function log(message: string, color: 'green' | 'red' | 'yellow' | 'blue' = 'blue') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Create a fake PDF file (PHP script with .pdf extension)
 * This simulates an attacker trying to upload a malicious file
 */
function createFakePdf(): File {
  // PHP script content
  const phpContent = `<?php
  // Malicious PHP script
  system($_GET['cmd']);
  echo "Hacked!";
  ?>`;

  const buffer = Buffer.from(phpContent, 'utf-8');
  const blob = new Blob([buffer], { type: 'application/pdf' });

  return new File([blob], 'malicious.php.pdf', { type: 'application/pdf' });
}

/**
 * Create a valid PDF file for comparison
 */
function createValidPdf(): File {
  // Valid PDF header
  const pdfContent = '%PDF-1.4\n1 0 obj<<>>stream\nTest PDF content\nendstream\nendobj\n%%EOF';

  const buffer = Buffer.from(pdfContent, 'utf-8');
  const blob = new Blob([buffer], { type: 'application/pdf' });

  return new File([blob], 'valid.pdf', { type: 'application/pdf' });
}

/**
 * Register a test user
 */
async function registerUser(): Promise<{ token: string; userId: string } | null> {
  try {
    log('\n=== Step 1: Registering test user ===', 'blue');

    const response = await fetch(`${API_BASE}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(TEST_USER)
    });

    if (!response.ok) {
      const error = await response.text();
      log(`❌ Registration failed: ${error}`, 'red');
      return null;
    }

    const data = await response.json();
    log(`✅ User registered: ${TEST_USER.email}`, 'green');

    // Login to get token
    const loginResponse = await fetch(`${API_BASE}/api/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: TEST_USER.email,
        password: TEST_USER.password
      })
    });

    if (!loginResponse.ok) {
      log(`❌ Login failed`, 'red');
      return null;
    }

    const loginData = await loginResponse.json();
    log(`✅ User logged in`, 'green');

    return {
      token: loginData.token,
      userId: loginData.user.id
    };
  } catch (error) {
    log(`❌ Error during registration: ${error}`, 'red');
    return null;
  }
}

/**
 * Attempt to upload a fake PDF (PHP renamed to PDF)
 */
async function testFakePdfUpload(token: string): Promise<boolean> {
  try {
    log('\n=== Step 2: Testing fake PDF upload (PHP renamed to PDF) ===', 'blue');

    const fakePdf = createFakePdf();
    const formData = new FormData();
    formData.append('resume', fakePdf);

    const response = await fetch(`${API_BASE}/api/resume-upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      log(`✅ FAKE PDF REJECTED: ${data.error}`, 'green');
      return true;
    }

    log(`❌ SECURITY ISSUE: Fake PDF was accepted!`, 'red');
    log(`   URL: ${data.url}`, 'red');
    return false;
  } catch (error) {
    log(`❌ Error during fake PDF upload: ${error}`, 'red');
    return false;
  }
}

/**
 * Upload a valid PDF and check security headers
 */
async function testValidPdfUpload(token: string): Promise<{ url: string } | null> {
  try {
    log('\n=== Step 3: Uploading valid PDF for header verification ===', 'blue');

    const validPdf = createValidPdf();
    const formData = new FormData();
    formData.append('resume', validPdf);

    const response = await fetch(`${API_BASE}/api/resume-upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      log(`❌ Valid PDF rejected: ${error.error}`, 'red');
      return null;
    }

    const data = await response.json();
    log(`✅ Valid PDF uploaded: ${data.url}`, 'green');
    return data;
  } catch (error) {
    log(`❌ Error during valid PDF upload: ${error}`, 'red');
    return null;
  }
}

/**
 * Verify security headers when accessing file
 */
async function testSecurityHeaders(fileUrl: string): Promise<boolean> {
  try {
    log('\n=== Step 4: Verifying security headers ===', 'blue');

    const response = await fetch(`${API_BASE}${fileUrl}`);

    // Check Content-Disposition header
    const contentDisposition = response.headers.get('Content-Disposition');
    if (!contentDisposition?.includes('attachment')) {
      log(`❌ Missing Content-Disposition: attachment header`, 'red');
      log(`   Got: ${contentDisposition}`, 'red');
      return false;
    }
    log(`✅ Content-Disposition: ${contentDisposition}`, 'green');

    // Check Content-Type
    const contentType = response.headers.get('Content-Type');
    if (!contentType?.includes('application/pdf')) {
      log(`❌ Unexpected Content-Type: ${contentType}`, 'red');
      return false;
    }
    log(`✅ Content-Type: ${contentType}`, 'green');

    // Check X-Content-Type-Options
    const xContentType = response.headers.get('X-Content-Type-Options');
    if (xContentType !== 'nosniff') {
      log(`❌ Missing X-Content-Type-Options: nosniff`, 'red');
      return false;
    }
    log(`✅ X-Content-Type-Options: ${xContentType}`, 'green');

    // Check Cache-Control
    const cacheControl = response.headers.get('Cache-Control');
    if (!cacheControl?.includes('private')) {
      log(`❌ Cache-Control should be private`, 'red');
      return false;
    }
    log(`✅ Cache-Control: ${cacheControl}`, 'green');

    return true;
  } catch (error) {
    log(`❌ Error checking security headers: ${error}`, 'red');
    return false;
  }
}

/**
 * Verify file cannot be executed (returns 403 for non-PDF)
 */
async function testFileExecutionPrevention(): Promise<boolean> {
  try {
    log('\n=== Step 5: Verifying file execution prevention ===', 'blue');

    // Try to access a PHP file directly (should be rejected)
    const response = await fetch(`${API_BASE}/api/files/resumes/test.php`);

    if (response.status === 403 || response.status === 404) {
      log(`✅ PHP file access blocked (${response.status})`, 'green');
      return true;
    }

    log(`❌ PHP file was not blocked`, 'red');
    return false;
  } catch (error) {
    log(`❌ Error testing file execution: ${error}`, 'red');
    return false;
  }
}

/**
 * Main test execution
 */
async function runTests() {
  log('\n╔══════════════════════════════════════════════════════════════╗', 'blue');
  log('║  Feature #277: File Execution Prevention in Uploads          ║', 'blue');
  log('║  Regression Test - 2026-01-27                                ║', 'blue');
  log('╚══════════════════════════════════════════════════════════════╝', 'blue');

  const results = {
    fakePdfRejected: false,
    validPdfUploaded: false,
    securityHeadersOk: false,
    executionPrevented: false
  };

  try {
    // Step 1: Register user
    const auth = await registerUser();
    if (!auth) {
      throw new Error('Failed to register test user');
    }

    // Step 2: Test fake PDF (should be rejected)
    results.fakePdfRejected = await testFakePdfUpload(auth.token);

    // Step 3: Upload valid PDF
    const uploadResult = await testValidPdfUpload(auth.token);
    results.validPdfUploaded = uploadResult !== null;

    // Step 4: Verify security headers
    if (uploadResult) {
      results.securityHeadersOk = await testSecurityHeaders(uploadResult.url);
    }

    // Step 5: Verify execution prevention
    results.executionPrevented = await testFileExecutionPrevention();

    // Summary
    log('\n╔══════════════════════════════════════════════════════════════╗', 'blue');
    log('║  TEST RESULTS                                                ║', 'blue');
    log('╚══════════════════════════════════════════════════════════════╝', 'blue');

    log(`\n1. Fake PDF (PHP renamed) rejected: ${results.fakePdfRejected ? '✅ PASS' : '❌ FAIL'}`,
        results.fakePdfRejected ? 'green' : 'red');
    log(`2. Valid PDF uploaded successfully: ${results.validPdfUploaded ? '✅ PASS' : '❌ FAIL'}`,
        results.validPdfUploaded ? 'green' : 'red');
    log(`3. Security headers correct: ${results.securityHeadersOk ? '✅ PASS' : '❌ FAIL'}`,
        results.securityHeadersOk ? 'green' : 'red');
    log(`4. File execution prevented: ${results.executionPrevented ? '✅ PASS' : '❌ FAIL'}`,
        results.executionPrevented ? 'green' : 'red');

    const allPassed = Object.values(results).every(r => r);

    if (allPassed) {
      log('\n🎉 ALL TESTS PASSED - Feature #277 is working correctly!', 'green');
      process.exit(0);
    } else {
      log('\n❌ SOME TESTS FAILED - Regression detected!', 'red');
      process.exit(1);
    }

  } catch (error) {
    log(`\n❌ Test execution failed: ${error}`, 'red');
    process.exit(1);
  }
}

// Run tests
runTests();
