/**
 * Verification script for Feature #34: File upload validates MIME type
 *
 * This script tests that the resume upload functionality correctly validates
 * file MIME types and rejects non-PDF files.
 */

import { mkdir } from 'fs/promises';
import { join } from 'path';
import { writeFileSync, readFileSync, unlinkSync } from 'fs';
import { randomBytes } from 'crypto';

async function main() {
  // Create test files directory
  const TEST_DIR = join(process.cwd(), 'test-files');
  await mkdir(TEST_DIR, { recursive: true });

  // Helper to create test files
  function createTestFile(filename: string, content: string, magicNumber?: Buffer) {
    const filepath = join(TEST_DIR, filename);
    let buffer = Buffer.from(content);

    if (magicNumber) {
      // Prepend magic number to simulate different file types
      buffer = Buffer.concat([magicNumber, buffer]);
    }

    writeFileSync(filepath, buffer);
    return filepath;
  }

  // Magic numbers for different file types
  const MAGIC_NUMBERS = {
    pdf: Buffer.from([0x25, 0x50, 0x44, 0x46]), // %PDF
    exe: Buffer.from([0x4D, 0x5A]), // MZ (Windows executable)
    jpg: Buffer.from([0xFF, 0xD8, 0xFF]), // JPEG
    png: Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 1, 0x0A, 0x00]), // PNG
    gif: Buffer.from([0x47, 0x49, 0x46, 0x38]), // GIF8
  };

  console.log('Creating test files for Feature #34 verification...\n');

  // 1. Valid PDF file
  const validPdf = createTestFile(
    'valid-resume.pdf',
    '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 612 792]>>endobj\n%%EOF',
    MAGIC_NUMBERS.pdf
  );
  console.log('✅ Created valid PDF:', validPdf);

  // 2. EXE file renamed to .pdf (should be rejected by magic number check)
  const exeAsPdf = createTestFile(
    'malicious.exe.pdf',
    'This is actually an executable file',
    MAGIC_NUMBERS.exe
  );
  console.log('✅ Created EXE with .pdf extension:', exeAsPdf);

  // 3. JPG file renamed to .pdf (should be rejected by magic number check)
  const jpgAsPdf = createTestFile(
    'image.jpg.pdf',
    'Fake image content',
    MAGIC_NUMBERS.jpg
  );
  console.log('✅ Created JPG with .pdf extension:', jpgAsPdf);

  // 4. PNG file renamed to .pdf (should be rejected by magic number check)
  const pngAsPdf = createTestFile(
    'image.png.pdf',
    'Fake PNG content',
    MAGIC_NUMBERS.png
  );
  console.log('✅ Created PNG with .pdf extension:', pngAsPdf);

  // 5. GIF file renamed to .pdf (should be rejected by magic number check)
  const gifAsPdf = createTestFile(
    'image.gif.pdf',
    'Fake GIF content',
    MAGIC_NUMBERS.gif
  );
  console.log('✅ Created GIF with .pdf extension:', gifAsPdf);

  // 6. File without PDF magic number but with .pdf extension
  const fakePdf = createTestFile(
    'fake.pdf',
    'This is not a real PDF file'
  );
  console.log('✅ Created fake PDF (no magic number):', fakePdf);

  console.log('\n' + '='.repeat(80));
  console.log('TEST FILES CREATED SUCCESSFULLY');
  console.log('='.repeat(80));
  console.log('\nAll test files are located in:', TEST_DIR);
  console.log('\nTo test manually:');
  console.log('1. Start the dev server: npm run dev');
  console.log('2. Login as a user');
  console.log('3. Go to /profile/edit');
  console.log('4. Try uploading each file from the test-files directory');
  console.log('\nExpected results:');
  console.log('- valid-resume.pdf: ✅ ACCEPTED');
  console.log('- malicious.exe.pdf: ❌ REJECTED (invalid magic number)');
  console.log('- image.jpg.pdf: ❌ REJECTED (invalid magic number)');
  console.log('- image.png.pdf: ❌ REJECTED (invalid magic number)');
  console.log('- image.gif.pdf: ❌ REJECTED (invalid magic number)');
  console.log('- fake.pdf: ❌ REJECTED (invalid magic number)');
  console.log('\n' + '='.repeat(80));

  // Save test file paths for browser automation
  const testFiles = {
    validPdf,
    exeAsPdf,
    jpgAsPdf,
    pngAsPdf,
    gifAsPdf,
    fakePdf
  };

  writeFileSync(
    join(TEST_DIR, 'test-files.json'),
    JSON.stringify(testFiles, null, 2)
  );
  console.log('\n✅ Test file paths saved to:', join(TEST_DIR, 'test-files.json'));
}

main().catch(console.error);
