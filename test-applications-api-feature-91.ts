import { db } from './lib/db/drizzle';
import { applications, users, cohorts, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

// Test the applications API directly by querying directly
async function testAPI() {
  const response = await fetch('http://localhost:3000/api/applications?status=pending');
  console.log('Status:', response.status);

  const text = await response.text();
  console.log('Response length:', text.length);
  console.log('First 500 chars:', text.substring(0, 500));

  if (response.ok) {
    const json = JSON.parse(text);
    console.log('Parsed JSON:', json.length, 'applications');
  }

  process.exit(0);
}

testAPI();
