#!/usr/bin/env tsx
/**
 * REGRESSION TEST: Feature #277 - File Execution Prevention
 * Date: 2026-01-28
 *
 * This test verifies that the security measures for file upload are still in place:
 * 1. Magic number validation prevents .php files renamed to .pdf
 * 2. Files are stored outside public directory
 * 3. Files are served via secure API with Content-Disposition: attachment
 * 4. X-Content-Type-Options: nosniff header is set
 * 5. File type validation rejects unknown types
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function log(message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') {
  const colors = {
    info: '\x1b[36m',    // Cyan
    success: '\x1b[32m', // Green
    error: '\x1b[31m',   // Red
    warning: '\x1b[33m'  // Yellow
  };
  const reset = '\x1b[0m';
  const prefix = {
    info: 'ℹ️',
    success: '✅',
    error: '❌',
    warning: '⚠️'
  };
  console.log(`${colors[type]}${prefix[type]} ${message}${reset}`);
}

function addResult(name: string, passed: boolean, details: string) {
  results.push({ name, passed, details });
  log(`${name}: ${passed ? 'PASS' : 'FAIL'}`, passed ? 'success' : 'error');
  if (details) {
    console.log(`   ${details}`);
  }
}

// TEST 1: Verify lib/utils/resume-upload.ts has magic number validation
log('TEST 1: Checking magic number validation in resume-upload.ts', 'info');
try {
  const resumeUploadPath = join(process.cwd(), 'lib/utils/resume-upload.ts');
  if (!existsSync(resumeUploadPath)) {
    addResult('Magic number validation code exists', false, 'resume-upload.ts not found');
  } else {
    const content = readFileSync(resumeUploadPath, 'utf-8');

    // Check for MAGIC_NUMBERS constant
    const hasMagicNumbers = content.includes('MAGIC_NUMBERS');
    const hasPdfMagic = content.includes('0x25, 0x50, 0x44, 0x46'); // %PDF
    const hasValidationFunc = content.includes('validateFileMagicNumber');
    const hasValidationCall = content.includes('if (!validateFileMagicNumber(buffer, \'pdf\'))');

    if (hasMagicNumbers && hasPdfMagic && hasValidationFunc && hasValidationCall) {
      addResult('Magic number validation code exists', true,
        'MAGIC_NUMBERS constant, PDF magic bytes (25 50 44 46), validation function, and validation call all present');
    } else {
      addResult('Magic number validation code exists', false,
        `Missing: ${!hasMagicNumbers ? 'MAGIC_NUMBERS ' : ''}${!hasPdfMagic ? 'PDF magic bytes ' : ''}${!hasValidationFunc ? 'validation function ' : ''}${!hasValidationCall ? 'validation call ' : ''}`);
    }
  }
} catch (error) {
  addResult('Magic number validation code exists', false, `Error: ${error}`);
}

// TEST 2: Verify files are stored in storage/ directory (not public/)
log('\nTEST 2: Checking file storage location', 'info');
try {
  const resumeUploadPath = join(process.cwd(), 'lib/utils/resume-upload.ts');
  const content = readFileSync(resumeUploadPath, 'utf-8');

  const usesStorageDir = content.includes("'storage', 'resumes'") || content.includes('"storage", "resumes"');
  const notUsesPublicDir = !content.includes("'public', 'resumes'") && !content.includes('"public", "resumes"');

  if (usesStorageDir && notUsesPublicDir) {
    addResult('Files stored in storage/ directory', true,
      'RESUME_DIR points to storage/resumes, not public/resumes');
  } else {
    addResult('Files stored in storage/ directory', false,
      `usesStorageDir: ${usesStorageDir}, notUsesPublicDir: ${notUsesPublicDir}`);
  }
} catch (error) {
  addResult('Files stored in storage/ directory', false, `Error: ${error}`);
}

// TEST 3: Verify files are served via /api/files/ (not direct /resumes/ URL)
log('\nTEST 3: Checking file URL format', 'info');
try {
  const resumeUploadPath = join(process.cwd(), 'lib/utils/resume-upload.ts');
  const content = readFileSync(resumeUploadPath, 'utf-8');

  const usesApiFilesUrl = content.includes('/api/files/resumes/');
  const notUsesDirectUrl = !content.includes("url: `/resumes/") && !content.includes('url: "/resumes/');

  if (usesApiFilesUrl && notUsesDirectUrl) {
    addResult('Files served via /api/files/ URL', true,
      'URL format is /api/files/resumes/${filename}, not /resumes/${filename}');
  } else {
    addResult('Files served via /api/files/ URL', false,
      `usesApiFilesUrl: ${usesApiFilesUrl}, notUsesDirectUrl: ${notUsesDirectUrl}`);
  }
} catch (error) {
  addResult('Files served via /api/files/ URL', false, `Error: ${error}`);
}

// TEST 4: Verify secure file serving API exists
log('\nTEST 4: Checking secure file serving API', 'info');
try {
  const apiRoutePath = join(process.cwd(), 'app/api/files/[...path]/route.ts');
  if (!existsSync(apiRoutePath)) {
    addResult('Secure file serving API exists', false, 'app/api/files/[...path]/route.ts not found');
  } else {
    const content = readFileSync(apiRoutePath, 'utf-8');

    // Check for Content-Disposition: attachment
    const hasContentDisposition = content.includes('Content-Disposition') && content.includes('attachment');

    // Check for X-Content-Type-Options: nosniff
    const hasNoSniff = content.includes('X-Content-Type-Options') && content.includes('nosniff');

    // Check for Content-Type validation
    const hasContentTypeCheck = content.includes('ALLOWED_TYPES') || content.includes('contentType');

    // Check for directory traversal protection
    const hasPathValidation = content.includes('..') && content.includes('Invalid file path');

    if (hasContentDisposition && hasNoSniff && hasContentTypeCheck && hasPathValidation) {
      addResult('Secure file serving API exists', true,
        'Has Content-Disposition: attachment, X-Content-Type-Options: nosniff, Content-Type validation, and path traversal protection');
    } else {
      addResult('Secure file serving API exists', false,
        `Missing: ${!hasContentDisposition ? 'Content-Disposition:attachment ' : ''}${!hasNoSniff ? 'nosniff header ' : ''}${!hasContentTypeCheck ? 'Content-Type check ' : ''}${!hasPathValidation ? 'path validation ' : ''}`);
    }
  }
} catch (error) {
  addResult('Secure file serving API exists', false, `Error: ${error}`);
}

// TEST 5: Verify file-upload.ts also has magic number validation for images
log('\nTEST 5: Checking magic number validation in file-upload.ts', 'info');
try {
  const fileUploadPath = join(process.cwd(), 'lib/utils/file-upload.ts');
  if (!existsSync(fileUploadPath)) {
    addResult('Image magic number validation exists', false, 'file-upload.ts not found');
  } else {
    const content = readFileSync(fileUploadPath, 'utf-8');

    const hasMagicNumbers = content.includes('MAGIC_NUMBERS');
    const hasJpegMagic = content.includes('0xFF, 0xD8, 0xFF'); // JPEG
    const hasPngMagic = content.includes('0x89, 0x50, 0x4E, 0x47'); // PNG
    const hasValidationFunc = content.includes('validateImageMagicNumber') || content.includes('validateFileMagicNumber');

    if (hasMagicNumbers && hasJpegMagic && hasPngMagic && hasValidationFunc) {
      addResult('Image magic number validation exists', true,
        'MAGIC_NUMBERS with JPEG and PNG magic bytes, plus validation function');
    } else {
      addResult('Image magic number validation exists', false,
        `Missing: ${!hasMagicNumbers ? 'MAGIC_NUMBERS ' : ''}${!hasJpegMagic ? 'JPEG magic ' : ''}${!hasPngMagic ? 'PNG magic ' : ''}${!hasValidationFunc ? 'validation function ' : ''}`);
    }
  }
} catch (error) {
  addResult('Image magic number validation exists', false, `Error: ${error}`);
}

// TEST 6: Verify storage directory structure exists
log('\nTEST 6: Checking storage directory structure', 'info');
try {
  const storageResumesPath = join(process.cwd(), 'storage', 'resumes');
  const storageAvatarsPath = join(process.cwd(), 'storage', 'avatars');

  const resumesExists = existsSync(storageResumesPath);
  const avatarsExists = existsSync(storageAvatarsPath);

  if (resumesExists && avatarsExists) {
    addResult('Storage directories exist', true,
      'Both storage/resumes/ and storage/avatars/ directories exist');
  } else {
    addResult('Storage directories exist', false,
      `resumes: ${resumesExists}, avatars: ${avatarsExists}`);
  }
} catch (error) {
  addResult('Storage directories exist', false, `Error: ${error}`);
}

// TEST 7: Verify that file type validation happens before storage
log('\nTEST 7: Checking validation happens before storage', 'info');
try {
  const resumeUploadPath = join(process.cwd(), 'lib/utils/resume-upload.ts');
  const content = readFileSync(resumeUploadPath, 'utf-8');

  // Find the order of operations - look for the actual validation call
  const magicNumberCheckPos = content.indexOf('if (!validateFileMagicNumber');
  const writeFilePos = content.indexOf('await writeFile');
  const mkdirPos = content.indexOf('mkdir');

  // Magic number check should come before writeFile
  const validationBeforeStorage = magicNumberCheckPos > 0 && writeFilePos > 0 && magicNumberCheckPos < writeFilePos;

  if (validationBeforeStorage) {
    addResult('Validation before storage', true,
      'Magic number validation occurs before writeFile (correct order)');
  } else {
    addResult('Validation before storage', false,
      `magicNumberCheckPos: ${magicNumberCheckPos}, writeFilePos: ${writeFilePos}`);
  }
} catch (error) {
  addResult('Validation before storage', false, `Error: ${error}`);
}

// TEST 8: Verify error message for spoofed files
log('\nTEST 8: Checking error message for file type spoofing', 'info');
try {
  const resumeUploadPath = join(process.cwd(), 'lib/utils/resume-upload.ts');
  const content = readFileSync(resumeUploadPath, 'utf-8');

  const hasSecurityLog = content.includes('SECURITY: File type spoofing detected');
  const hasErrorMessage = content.includes('Invalid file format. File content does not match');
  const returnsError = content.includes('success: false') && content.includes('error:');

  if (hasSecurityLog && hasErrorMessage && returnsError) {
    addResult('File spoofing error handling', true,
      'Logs security alert, returns descriptive error message, and sets success: false');
  } else {
    addResult('File spoofing error handling', false,
      `Missing: ${!hasSecurityLog ? 'security log ' : ''}${!hasErrorMessage ? 'error message ' : ''}${!returnsError ? 'error return ' : ''}`);
  }
} catch (error) {
  addResult('File spoofing error handling', false, `Error: ${error}`);
}

// TEST 9: Verify Content-Disposition header forces attachment
log('\nTEST 9: Checking Content-Disposition header forces attachment', 'info');
try {
  const apiRoutePath = join(process.cwd(), 'app/api/files/[...path]/route.ts');
  if (!existsSync(apiRoutePath)) {
    addResult('Content-Disposition forces attachment', false, 'API route not found');
  } else {
    const content = readFileSync(apiRoutePath, 'utf-8');

    // Should use 'attachment' not 'inline' (check both quote styles and template literals)
    const usesAttachment = content.includes("'attachment'") || content.includes('"attachment"') || content.includes('`attachment');
    const notInline = !content.includes("'inline'") && !content.includes('"inline"');

    if (usesAttachment && notInline) {
      addResult('Content-Disposition forces attachment', true,
        'Uses "attachment" to force download, prevents inline execution');
    } else {
      addResult('Content-Disposition forces attachment', false,
        `usesAttachment: ${usesAttachment}, notInline: ${notInline}`);
    }
  }
} catch (error) {
  addResult('Content-Disposition forces attachment', false, `Error: ${error}`);
}

// TEST 10: Verify MIME type sniffing prevention
log('\nTEST 10: Checking MIME sniffing prevention', 'info');
try {
  const apiRoutePath = join(process.cwd(), 'app/api/files/[...path]/route.ts');
  if (!existsSync(apiRoutePath)) {
    addResult('MIME sniffing prevention', false, 'API route not found');
  } else {
    const content = readFileSync(apiRoutePath, 'utf-8');

    const hasNoSniff = content.includes('X-Content-Type-Options') && content.includes('nosniff');
    const hasContentType = content.includes('Content-Type');

    if (hasNoSniff && hasContentType) {
      addResult('MIME sniffing prevention', true,
        'X-Content-Type-Options: nosniff prevents browser MIME sniffing');
    } else {
      addResult('MIME sniffing prevention', false,
        `Missing: ${!hasNoSniff ? 'nosniff header ' : ''}${!hasContentType ? 'Content-Type header ' : ''}`);
    }
  }
} catch (error) {
  addResult('MIME sniffing prevention', false, `Error: ${error}`);
}

// Print summary
console.log('\n' + '='.repeat(80));
console.log('REGRESSION TEST SUMMARY: Feature #277 - File Execution Prevention');
console.log('='.repeat(80));

const passed = results.filter(r => r.passed).length;
const total = results.length;
const percentage = ((passed / total) * 100).toFixed(1);

console.log(`\nTotal Tests: ${total}`);
console.log(`Passed: ${passed} (${percentage}%)`);
console.log(`Failed: ${total - passed} (${(100 - parseFloat(percentage)).toFixed(1)}%)`);

console.log('\nDetailed Results:');
console.log('-'.repeat(80));

results.forEach((result, index) => {
  const status = result.passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${index + 1}. ${status}: ${result.name}`);
  if (result.details) {
    console.log(`   ${result.details}`);
  }
});

console.log('\n' + '='.repeat(80));

if (passed === total) {
  log('ALL TESTS PASSED - Feature #277 security measures are intact!', 'success');
  process.exit(0);
} else {
  log(`SOME TESTS FAILED - ${total - passed} regression(s) detected!`, 'error');
  process.exit(1);
}
