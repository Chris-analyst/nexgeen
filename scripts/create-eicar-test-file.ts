import { writeFile } from 'fs/promises';
import { join } from 'path';

/**
 * Creates an EICAR test file for antivirus testing
 *
 * The EICAR test file is a standard harmless test file that all
 * antivirus software should detect as malicious (it's a test signature).
 *
 * Contents: X5O!P%@AP[4\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*
 *
 * This is NOT a real virus - it's just a test string that antivirus vendors
 * agreed to detect.
 */
async function createEicarTestFiles() {
  const eicarSignature = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';

  // Create different formats for testing
  const files = [
    { name: 'eicar-test-file.txt', content: eicarSignature },
    { name: 'eicar-test-file.pdf', content: `%PDF-1.4\n${eicarSignature}\n%%EOF` }, // Fake PDF with EICAR
    { name: 'eicar-test-file.jpg', content: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, ...Buffer.from(eicarSignature)]) } // Fake JPEG
  ];

  for (const file of files) {
    const filepath = join(process.cwd(), 'public', 'test-downloads', file.name);

    try {
      await writeFile(filepath, file.content);
      console.log(`✅ Created: ${filepath}`);
    } catch (error) {
      console.error(`❌ Failed to create ${filepath}:`, error);
    }
  }

  console.log('\n📝 EICAR test files created!');
  console.log('📍 Location: public/test-downloads/');
  console.log('\n⚠️  These files will be detected by antivirus software.');
  console.log('🧪 They are safe - just test signatures for antivirus testing.');
}

createEicarTestFiles().catch(console.error);
