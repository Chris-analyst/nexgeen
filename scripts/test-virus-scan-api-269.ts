/**
 * Test virus scanning via API call for Feature #269
 * This simulates uploading a file through the resume upload endpoint
 */

async function testVirusScanningAPI() {
  const baseUrl = 'http://localhost:3000';

  // First, sign in to get a session cookie
  console.log('\n📝 Step 1: Signing in...');
  const signInResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-269@example.com',
      password: 'password123'
    })
  });

  if (!signInResponse.ok) {
    console.error('❌ Failed to sign in');
    return;
  }

  const signInData = await signInResponse.json();
  const sessionCookie = signInResponse.token;

  console.log(`✅ Signed in successfully`);

  // Create a clean test PDF buffer
  console.log('\n📝 Step 2: Creating test PDF...');
  const cleanPdfContent = '%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Count 0\n/Kids []\n>>\nendobj\nxref\n0 3\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\ntrailer\n<<\n/Size 3\n/Root 1 0 R\n>>\nstartxref\n110\n%%EOF';
  const pdfBuffer = Buffer.from(cleanPdfContent);

  // Create FormData with the PDF file
  const formData = new FormData();
  const file = new File([pdfBuffer], 'test-virus-scan-269.pdf', { type: 'application/pdf' });
  formData.append('resume', file);

  // Upload the file
  console.log('\n📝 Step 3: Uploading file with virus scanning...');
  console.log(`   File size: ${pdfBuffer.length} bytes`);
  console.log(`   File type: application/pdf`);

  const uploadResponse = await fetch(`${baseUrl}/api/resume-upload`, {
    method: 'POST',
    headers: {
      'Cookie': `session=${sessionCookie}`
    },
    body: formData
  });

  const uploadData = await uploadResponse.json();

  console.log('\n📊 Upload Response:');
  console.log(`   Status: ${uploadResponse.status}`);
  console.log(`   Success: ${uploadData.success}`);
  console.log(`   URL: ${uploadData.url || 'N/A'}`);
  console.log(`   Scan Result: ${JSON.stringify(uploadData.scanResult, null, 2)}`);
  console.log(`   Error: ${uploadData.error || 'None'}`);

  if (uploadData.success) {
    console.log('\n✅ File uploaded successfully with virus scanning!');

    if (uploadData.scanResult) {
      console.log('\n🔍 Scan Details:');
      console.log(`   Scanned: ${uploadData.scanResult.scanned}`);
      console.log(`   Engine: ${uploadData.scanResult.engine}`);
      console.log(`   Threat Found: ${uploadData.scanResult.threatFound || 'None - file is clean'}`);

      if (uploadData.scanResult.engine === 'unavailable') {
        console.log('\n⚠️  Note: ClamAV is not installed on this system.');
        console.log('   Files are being allowed with graceful fallback (optional feature).');
      } else if (uploadData.scanResult.engine !== 'disabled') {
        console.log(`\n✅ Virus scanning is active and working!`);
      }
    }
  } else {
    console.log('\n❌ File upload failed:');
    console.log(`   ${uploadData.error}`);

    if (uploadData.scanResult?.threatFound) {
      console.log('\n🚨 SECURITY ALERT:');
      console.log(`   Threat detected: ${uploadData.scanResult.threatFound}`);
      console.log(`   Engine: ${uploadData.scanResult.engine}`);
      console.log('   Malicious file was blocked successfully!');
    }
  }

  return uploadData;
}

testVirusScanningAPI()
  .then(() => {
    console.log('\n' + '='.repeat(80));
    console.log('✅ Test complete');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  });
