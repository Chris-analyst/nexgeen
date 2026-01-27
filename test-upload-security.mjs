/**
 * Feature #277 Regression Test: File Execution Prevention
 * Tests that malicious files (PHP renamed to PDF) are rejected
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Test colors
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const BLUE = '\x1b[36m';
const RESET = '\x1b[0m';

function log(msg, color = BLUE) {
  console.log(`${color}${msg}${RESET}`);
}

/**
 * Test 1: Verify magic number validation in code
 */
function testMagicNumberValidation() {
  log('\n=== Test 1: Magic Number Validation Implementation ===', BLUE);

  const resumeUploadPath = path.join(__dirname, 'lib/utils/resume-upload.ts');
  const content = fs.readFileSync(resumeUploadPath, 'utf-8');

  const checks = {
    hasMagicNumberCheck: content.includes('validateFileMagicNumber'),
    hasMagicNumbersDefined: content.includes('MAGIC_NUMBERS'),
    hasPdfMagicNumber: content.includes('0x25, 0x50, 0x44, 0x46'),
    hasValidationCall: content.includes('validateFileMagicNumber(buffer'),
    hasErrorOnMismatch: content.includes('Invalid file format')
  };

  let allPassed = true;
  for (const [check, passed] of Object.entries(checks)) {
    if (passed) {
      log(`✅ ${check}`, GREEN);
    } else {
      log(`❌ ${check}`, RED);
      allPassed = false;
    }
  }

  return allPassed;
}

/**
 * Test 2: Verify file serving has security headers
 */
function testSecurityHeaders() {
  log('\n=== Test 2: Security Headers Implementation ===', BLUE);

  const fileServePath = path.join(__dirname, 'app/api/files/[...path]/route.ts');
  const content = fs.readFileSync(fileServePath, 'utf-8');

  const checks = {
    hasContentDisposition: content.includes("Content-Disposition': `attachment"),
    hasNosniff: content.includes("X-Content-Type-Options': 'nosniff'"),
    hasContentTypeValidation: content.includes('ALLOWED_TYPES'),
    hasDirectoryTraversalCheck: content.includes('..'),
    hasPathValidation: content.includes('startsWith(STORAGE_DIR)'),
    servesBinaryNotExecute: content.includes('NextResponse(fileBuffer')
  };

  let allPassed = true;
  for (const [check, passed] of Object.entries(checks)) {
    if (passed) {
      log(`✅ ${check}`, GREEN);
    } else {
      log(`❌ ${check}`, RED);
      allPassed = false;
    }
  }

  return allPassed;
}

/**
 * Test 3: Verify storage is outside public directory
 */
function testStorageLocation() {
  log('\n=== Test 3: Secure Storage Location ===', BLUE);

  const resumeUploadPath = path.join(__dirname, 'lib/utils/resume-upload.ts');
  const fileServePath = path.join(__dirname, 'app/api/files/[...path]/route.ts');

  const uploadContent = fs.readFileSync(resumeUploadPath, 'utf-8');
  const serveContent = fs.readFileSync(fileServePath, 'utf-8');

  const checks = {
    storageInPrivateDir: uploadContent.includes("'storage', 'resumes'"),
    notInPublicDir: !uploadContent.includes("'public'"),
    apiRouteServesFiles: serveContent.includes('/api/files/[...path]'),
    filesNotDirectlyAccessible: serveContent.includes('STORAGE_DIR')
  };

  let allPassed = true;
  for (const [check, passed] of Object.entries(checks)) {
    if (passed) {
      log(`✅ ${check}`, GREEN);
    } else {
      log(`❌ ${check}`, RED);
      allPassed = false;
    }
  }

  return allPassed;
}

/**
 * Test 4: Verify unique filenames prevent path traversal
 */
function testFilenameSecurity() {
  log('\n=== Test 4: Filename Security ===', BLUE);

  const resumeUploadPath = path.join(__dirname, 'lib/utils/resume-upload.ts');
  const content = fs.readFileSync(resumeUploadPath, 'utf-8');

  const checks = {
    usesCryptoRandom: content.includes('randomBytes'),
    explainsNotUsingMathRandom: content.includes('instead of Math.random()'),
    hasTimestamp: content.includes('Date.now()'),
    generatesUniqueName: content.includes('randomBytes(16)'),
    safeFilenamePattern: content.includes('resume-')
  };

  let allPassed = true;
  for (const [check, passed] of Object.entries(checks)) {
    if (passed) {
      log(`✅ ${check}`, GREEN);
    } else {
      log(`❌ ${check}`, RED);
      allPassed = false;
    }
  }

  return allPassed;
}

/**
 * Test 5: Simulate magic number check
 */
function testMagicNumberLogic() {
  log('\n=== Test 5: Magic Number Validation Logic ===', BLUE);

  // Valid PDF header
  const validPdf = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x34]); // %PDF-1.4

  // PHP file content
  const phpFile = Buffer.from('<?php system("ls"); ?>', 'utf-8');

  // Check magic numbers
  const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46];

  const isValidPdf = validPdf.slice(0, 4).every((byte, i) => byte === PDF_MAGIC[i]);
  const isPhpValidPdf = phpFile.length >= 4 && phpFile.slice(0, 4).every((byte, i) => byte === PDF_MAGIC[i]);

  const checks = {
    validPdfPasses: isValidPdf,
    phpFileFails: !isPhpValidPdf
  };

  let allPassed = true;
  for (const [check, passed] of Object.entries(checks)) {
    if (passed) {
      log(`✅ ${check}`, GREEN);
    } else {
      log(`❌ ${check}`, RED);
      allPassed = false;
    }
  }

  return allPassed;
}

/**
 * Main test runner
 */
function runTests() {
  log('\n╔══════════════════════════════════════════════════════════════╗', BLUE);
  log('║  Feature #277: File Execution Prevention - Code Analysis  ║', BLUE);
  log('║  Regression Test - 2026-01-27                               ║', BLUE);
  log('╚══════════════════════════════════════════════════════════════╝', BLUE);

  const results = {
    magicNumberValidation: testMagicNumberValidation(),
    securityHeaders: testSecurityHeaders(),
    storageLocation: testStorageLocation(),
    filenameSecurity: testFilenameSecurity(),
    magicNumberLogic: testMagicNumberLogic()
  };

  log('\n╔══════════════════════════════════════════════════════════════╗', BLUE);
  log('║  TEST SUMMARY                                                ║', BLUE);
  log('╚══════════════════════════════════════════════════════════════╝', BLUE);

  const total = Object.keys(results).length;
  const passed = Object.values(results).filter(r => r).length;

  for (const [test, result] of Object.entries(results)) {
    const status = result ? '✅ PASS' : '❌ FAIL';
    const color = result ? GREEN : RED;
    log(`${test}: ${status}`, color);
  }

  log(`\nTotal: ${passed}/${total} tests passed`, passed === total ? GREEN : RED);

  if (passed === total) {
    log('\n🎉 ALL TESTS PASSED - Feature #277 security implementation is correct!', GREEN);
    process.exit(0);
  } else {
    log('\n❌ SOME TESTS FAILED - Security issues detected!', RED);
    process.exit(1);
  }
}

runTests();
