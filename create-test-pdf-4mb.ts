/**
 * Script to create a 4MB PDF file for testing Feature #35
 * This file should be accepted by the upload system
 */

import { writeFile } from 'fs/promises';
import { join } from 'path';

async function createSmallPDF() {
  // Create a 4MB PDF (under 5MB limit)
  const targetSize = 4 * 1024 * 1024; // 4MB
  const pdfHeader = '%PDF-1.4\n';
  const filler = 'A'.repeat(1000) + '\n';
  const pdfFooter = '%%EOF\n';

  let content = pdfHeader;

  // Add filler until we reach target size
  const currentSize = content.length;
  const remainingSize = targetSize - currentSize - pdfFooter.length;
  const fillerCount = Math.floor(remainingSize / filler.length);

  for (let i = 0; i < fillerCount; i++) {
    content += filler;
  }

  content += pdfFooter;

  const filename = 'test-resume-4mb-accept.pdf';
  const filepath = join(process.cwd(), 'public', filename);

  await writeFile(filepath, content);

  console.log(`✅ Created 4MB PDF: ${filename}`);
  console.log(`   File size: ${(content.length / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Path: ${filepath}`);
}

createSmallPDF().catch(console.error);
