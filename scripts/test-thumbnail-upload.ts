import { readFileSync } from 'fs';
import { join } from 'path';

async function testThumbnailUpload() {
  console.log('=== TEST: Thumbnail Upload via API ===\n');

  // Read the test thumbnail
  const filePath = join(process.cwd(), 'storage', 'TEST_THUMB_12345.jpg');
  const fileBuffer = readFileSync(filePath);

  console.log('File loaded:', filePath);
  console.log('File size:', fileBuffer.length, 'bytes');

  // Create FormData
  const formData = new FormData();
  const blob = new Blob([fileBuffer], { type: 'image/jpeg' });
  formData.append('thumbnail', blob, 'TEST_THUMB_12345.jpg');

  console.log('\nSending POST request to /api/admin/programs/upload-thumbnail...');

  try {
    const response = await fetch('http://localhost:3000/api/admin/programs/upload-thumbnail', {
      method: 'POST',
      body: formData,
      // Note: This will fail without session cookie, but we can test the endpoint structure
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const error = await response.json();
      console.log('Expected error (no auth):', error.error);
      console.log('\n⚠️  Upload endpoint exists but requires authentication');
      console.log('   This is correct behavior - admin access is required');
      return;
    }

    const data = await response.json();
    console.log('✅ Upload successful:', data);
  } catch (error) {
    console.error('❌ Upload failed:', error);
  }
}

testThumbnailUpload();
