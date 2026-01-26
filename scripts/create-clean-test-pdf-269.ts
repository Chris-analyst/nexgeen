import { writeFile } from 'fs/promises';
import { join } from 'path';

/**
 * Create a clean test PDF for virus scanning upload test
 */
async function createCleanTestPdf() {
  // Minimal valid PDF
  const pdfContent = Buffer.from(
    '%PDF-1.4\n' +
    '1 0 obj\n' +
    '<<\n' +
    '/Type /Catalog\n' +
    '/Pages 2 0 R\n' +
    '>>\n' +
    'endobj\n' +
    '2 0 obj\n' +
    '<<\n' +
    '/Type /Pages\n' +
    '/Count 0\n' +
    '/Kids []\n' +
    '>>\n' +
    'endobj\n' +
    'xref\n' +
    '0 3\n' +
    '0000000000 65535 f\n' +
    '0000000009 00000 n\n' +
    '0000000058 00000 n\n' +
    'trailer\n' +
    '<<\n' +
    '/Size 3\n' +
    '/Root 1 0 R\n' +
    '>>\n' +
    'startxref\n' +
    '110\n' +
    '%%EOF'
  );

  const filepath = join(process.cwd(), 'public', 'test-clean-resume-269.pdf');
  await writeFile(filepath, pdfContent);

  console.log(`✅ Created clean test PDF: ${filepath}`);
  console.log(`   Size: ${pdfContent.length} bytes`);
  console.log(`   Use this file to test virus scanning on upload`);
}

createCleanTestPdf().catch(console.error);
