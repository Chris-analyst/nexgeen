import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

// Create test files for Feature #98 verification
// Test invalid file formats (JPG, EXE) and valid PDF

const TEST_DIR = join(process.cwd(), 'test-uploads');

async function createTestFiles() {
  await mkdir(TEST_DIR, { recursive: true });

  // 1. Create fake JPG file (text file with .jpg extension)
  const fakeJpgPath = join(TEST_DIR, 'test-fake-resume.jpg');
  await writeFile(fakeJpgPath, 'This is not a real JPG file, just text');
  console.log('✅ Created fake JPG:', fakeJpgPath);

  // 2. Create fake EXE file (text file with .exe extension)
  const fakeExePath = join(TEST_DIR, 'test-fake-resume.exe');
  await writeFile(fakeExePath, 'This is not a real EXE file, just text');
  console.log('✅ Created fake EXE:', fakeExePath);

  // 3. Create real PDF file
  const pdfPath = join(TEST_DIR, 'test-valid-resume.pdf');
  const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/MediaBox [0 0 612 792]
/Contents 5 0 R
>>
endobj
4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj
5 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
50 700 Td
(Test Resume) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000262 00000 n
0000000343 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
430
%%EOF`;
  await writeFile(pdfPath, pdfContent);
  console.log('✅ Created valid PDF:', pdfPath);
}

createTestFiles().catch(console.error);
