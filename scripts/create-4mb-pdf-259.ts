import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

// Create a 4MB PDF file for testing upload progress
// PDF header (minimal valid PDF)
const pdfHeader = '%PDF-1.4\n';
const pdfFooter = '%%EOF\n';

// Create a simple PDF with repeated content to reach 4MB
function createTestPDF(sizeInMB: number): Buffer {
  const targetSize = sizeInMB * 1024 * 1024; // Convert to bytes

  // Start with PDF header
  let content = pdfHeader;

  // Add some PDF objects
  content += '1 0 obj\n';
  content += '<<\n';
  content += '/Type /Catalog\n';
  content += '/Pages 2 0 R\n';
  content += '>>\n';
  content += 'endobj\n';

  content += '2 0 obj\n';
  content += '<<\n';
  content += '/Type /Pages\n';
  content += '/Kids [3 0 R]\n';
  content += '/Count 1\n';
  content += '>>\n';
  content += 'endobj\n';

  content += '3 0 obj\n';
  content += '<<\n';
  content += '/Type /Page\n';
  content += '/Parent 2 0 R\n';
  content += '/Resources <<\n';
  content += '/Font <<\n';
  content += '/F1 4 0 R\n';
  content += '>>\n';
  content += '>>\n';
  content += '/MediaBox [0 0 612 792]\n';
  content += '/Contents 5 0 R\n';
  content += '>>\n';
  content += 'endobj\n';

  content += '4 0 obj\n';
  content += '<<\n';
  content += '/Type /Font\n';
  content += '/Subtype /Type1\n';
  content += '/BaseFont /Helvetica\n';
  content += '>>\n';
  content += 'endobj\n';

  content += '5 0 obj\n';
  content += '<<\n';
  content += '/Length 0\n';
  content += '>>\n';
  content += 'stream\n';
  content += 'endstream\n';
  content += 'endobj\n';

  content += 'xref\n';
  content += '0 6\n';
  content += '0000000000 65535 f\n';
  content += '0000000009 00000 n\n';
  content += '0000000058 00000 n\n';
  content += '0000000115 00000 n\n';
  content += '0000000246 00000 n\n';
  content += '0000000327 00000 n\n';
  content += 'trailer\n';
  content += '<<\n';
  content += '/Size 6\n';
  content += '/Root 1 0 R\n';
  content += '>>\n';

  // Add padding to reach target size
  const currentSize = Buffer.byteLength(content + pdfFooter);
  const remainingSize = targetSize - currentSize;

  if (remainingSize > 0) {
    // Add comment padding (PDF comments start with %)
    const paddingSize = remainingSize - 100; // Leave room for footer
    const padding = '% ' + 'A'.repeat(paddingSize - 3) + '\n';
    content += padding;
  }

  content += pdfFooter;

  return Buffer.from(content, 'utf-8');
}

// Create uploads directory if it doesn't exist
const uploadsDir = join(process.cwd(), 'test-uploads');
mkdirSync(uploadsDir, { recursive: true });

// Create 4MB PDF
const pdf = createTestPDF(4);
const filename = join(uploadsDir, 'test-resume-4mb.pdf');
writeFileSync(filename, pdf);

console.log('✅ Created 4MB test PDF:', filename);
console.log('File size:', (pdf.length / 1024 / 1024).toFixed(2), 'MB');
