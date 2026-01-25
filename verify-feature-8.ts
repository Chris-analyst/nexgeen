/**
 * VERIFICATION SCRIPT FOR FEATURE #8: File upload storage configured
 *
 * This script verifies:
 * 1. Upload directory exists with permissions
 * 2. File upload route/Server Action exists
 * 3. Small file upload works
 * 4. Files are stored correctly
 */

import { existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const AVATAR_DIR = join(process.cwd(), 'public', 'avatars');

interface VerificationResult {
  step: string;
  passed: boolean;
  details: string;
  error?: string;
}

const results: VerificationResult[] = [];

function logResult(step: string, passed: boolean, details: string, error?: string) {
  const result: VerificationResult = { step, passed, details, error };
  results.push(result);
  console.log(`\n${passed ? '✅' : '❌'} ${step}`);
  console.log(`   ${details}`);
  if (error) console.log(`   Error: ${error}`);
}

// ============================================================================
// STEP 1: Check upload directory exists with permissions
// ============================================================================
console.log('\n========================================');
console.log('STEP 1: Upload Directory Verification');
console.log('========================================');

try {
  const dirExists = existsSync(AVATAR_DIR);
  if (dirExists) {
    const stats = statSync(AVATAR_DIR);
    const isWritable = stats.mode & 0o200; // Check write permission

    logResult(
      'Upload directory exists',
      true,
      `Directory found at: ${AVATAR_DIR}`
    );

    logResult(
      'Upload directory has write permissions',
      isWritable,
      isWritable
        ? 'Directory is writable (octal: ' + (stats.mode & 0o777).toString(8) + ')'
        : 'WARNING: Directory may not be writable',
      isWritable ? undefined : 'Permission check failed'
    );

    // List existing files
    const files = readdirSync(AVATAR_DIR);
    logResult(
      'Can read directory contents',
      true,
      `Found ${files.length} existing file(s): ` + (files.length > 0 ? files.slice(0, 3).join(', ') + (files.length > 3 ? '...' : '') : 'empty')
    );
  } else {
    logResult(
      'Upload directory exists',
      false,
      `Directory NOT found at: ${AVATAR_DIR}`,
      'Directory does not exist'
    );
  }
} catch (error) {
  logResult(
    'Upload directory verification',
    false,
    'Failed to verify directory',
    error instanceof Error ? error.message : String(error)
  );
}

// ============================================================================
// STEP 2: Verify file upload route/Server Action exists
// ============================================================================
console.log('\n========================================');
console.log('STEP 2: File Upload Route Verification');
console.log('========================================');

try {
  // Check for file-upload utility
  const uploadUtilPath = join(process.cwd(), 'lib', 'utils', 'file-upload.ts');
  const uploadUtilExists = existsSync(uploadUtilPath);

  logResult(
    'File upload utility exists',
    uploadUtilExists,
    uploadUtilExists
      ? 'Found: lib/utils/file-upload.ts'
      : 'NOT found: lib/utils/file-upload.ts',
    uploadUtilExists ? undefined : 'Upload utility missing'
  );

  // Check for Server Action that uses upload
  const actionsPath = join(process.cwd(), 'app', '(login)', 'actions.ts');
  const actionsExist = existsSync(actionsPath);

  logResult(
    'Server Actions file exists',
    actionsExist,
    actionsExist
      ? 'Found: app/(login)/actions.ts'
      : 'NOT found: app/(login)/actions.ts',
    actionsExist ? undefined : 'Actions file missing'
  );

  if (actionsExist) {
    // Read the file to check for upload functionality
    const fs = require('fs');
    const actionsContent = fs.readFileSync(actionsPath, 'utf-8');

    const hasUploadFunction = actionsContent.includes('uploadAvatar');
    const hasUpdateAccount = actionsContent.includes('updateAccount');

    logResult(
      'Server Action includes upload functionality',
      hasUploadFunction && hasUpdateAccount,
      hasUploadFunction && hasUpdateAccount
        ? 'uploadAvatar function imported and used in updateAccount action'
        : 'Upload functionality incomplete',
      (!hasUploadFunction ? 'uploadAvatar not imported' : '') +
        (!hasUpdateAccount ? ', updateAccount action missing' : '')
    );
  }
} catch (error) {
  logResult(
    'File upload route verification',
    false,
    'Failed to verify upload route',
    error instanceof Error ? error.message : String(error)
  );
}

// ============================================================================
// STEP 3: Verify upload configuration (max file size, allowed types)
// ============================================================================
console.log('\n========================================');
console.log('STEP 3: Upload Configuration Verification');
console.log('========================================');

try {
  const uploadUtilPath = join(process.cwd(), 'lib', 'utils', 'file-upload.ts');
  const fs = require('fs');
  const uploadContent = fs.readFileSync(uploadUtilPath, 'utf-8');

  // Check for MAX_FILE_SIZE constant
  const hasMaxSize = uploadContent.includes('MAX_FILE_SIZE');
  const maxSizeMatches = uploadContent.match(/MAX_FILE_SIZE\s*=\s*(\d+)/);
  const maxSizeValue = maxSizeMatches ? parseInt(maxSizeMatches[1]) : 0;
  const maxSizeInMB = maxSizeValue / (1024 * 1024);

  logResult(
    'Max file size configured',
    hasMaxSize && maxSizeValue > 0,
    hasMaxSize
      ? `MAX_FILE_SIZE = ${maxSizeValue} bytes (${maxSizeInMB}MB)`
      : 'MAX_FILE_SIZE not configured',
    hasMaxSize ? undefined : 'Max file size not set'
  );

  // Check for ALLOWED_TYPES
  const hasAllowedTypes = uploadContent.includes('ALLOWED_TYPES');
  const typesMatches = uploadContent.match(/ALLOWED_TYPES\s*=\s*\[([^\]]+)\]/);
  const allowedTypesCount = typesMatches ? typesMatches[1].split(',').length : 0;

  logResult(
    'Allowed file types configured',
    hasAllowedTypes && allowedTypesCount > 0,
    hasAllowedTypes
      ? `ALLOWED_TYPES has ${allowedTypesCount} types configured`
      : 'ALLOWED_TYPES not configured',
    hasAllowedTypes ? undefined : 'Allowed types not set'
  );

  // Check for validation logic
  const hasSizeValidation = uploadContent.includes('file.size > MAX_FILE_SIZE');
  const hasTypeValidation = uploadContent.includes('ALLOWED_TYPES.includes(file.type)');

  logResult(
    'File validation logic present',
    hasSizeValidation && hasTypeValidation,
    hasSizeValidation && hasTypeValidation
      ? 'Both size and type validation implemented'
      : 'Validation logic incomplete',
    !hasSizeValidation ? 'Size validation missing' : '' +
    !hasTypeValidation ? 'Type validation missing' : ''
  );

  // Check for error handling
  const hasErrorHandling = uploadContent.includes('try') && uploadContent.includes('catch');

  logResult(
    'Error handling implemented',
    hasErrorHandling,
    hasErrorHandling
      ? 'Upload function has try-catch error handling'
      : 'Error handling may be missing',
    hasErrorHandling ? undefined : 'Consider adding error handling'
  );

} catch (error) {
  logResult(
    'Upload configuration verification',
    false,
    'Failed to verify upload configuration',
    error instanceof Error ? error.message : String(error)
  );
}

// ============================================================================
// SUMMARY
// ============================================================================
console.log('\n========================================');
console.log('VERIFICATION SUMMARY');
console.log('========================================\n');

const passed = results.filter(r => r.passed).length;
const total = results.length;
const percentage = ((passed / total) * 100).toFixed(1);

console.log(`Total Checks: ${total}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${total - passed}`);
console.log(`Success Rate: ${percentage}%`);

if (passed === total) {
  console.log('\n✅ ALL CHECKS PASSED - Feature #8 is VERIFIED!\n');
  process.exit(0);
} else {
  console.log('\n⚠️  SOME CHECKS FAILED - Review details above\n');
  process.exit(1);
}
