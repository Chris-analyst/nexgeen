import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Create a fake PDF (PHP content with .pdf extension)
const phpContent = '<?php system("ls"); echo "Hacked!"; ?>';
const fakePdfPath = path.join(__dirname, 'test-malicious.pdf');
fs.writeFileSync(fakePdfPath, phpContent);

// Create a valid PDF
const validPdfContent = '%PDF-1.4\n1 0 obj<<>>stream\nTest\nendstream\nendobj\n%%EOF';
const validPdfPath = path.join(__dirname, 'test-valid.pdf');
fs.writeFileSync(validPdfPath, validPdfContent);

console.log('✅ Created test files:');
console.log(`  - ${fakePdfPath} (PHP content, .pdf extension)`);
console.log(`  - ${validPdfPath} (Valid PDF)`);
