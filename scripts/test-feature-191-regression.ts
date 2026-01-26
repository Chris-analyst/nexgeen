import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';

async function testFeature191() {
  console.log('=== Feature #191 Regression Test: URL Field Validation ===\n');

  // Create test user
  const email = 'test-191-regression@example.com';
  const password = 'testpass123';

  console.log('Step 1: Creating test user...');
  const passwordHash = await hashPassword(password);

  // Check if user exists
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  let userId: number;

  if (existing.length > 0) {
    console.log('✓ User already exists, using existing account');
    userId = existing[0].id!;
  } else {
    const [newUser] = await db.insert(users).values({
      email,
      passwordHash,
      name: 'Test User 191',
      role: 'student',
      emailVerified: true, // Auto-verify for testing
    }).returning();

    userId = newUser.id!;
    console.log('✓ Test user created:', email);
  }

  // Now test URL validation by making API calls
  console.log('\nStep 2: Testing URL validation via API...');

  // Test 1: Invalid URL should be rejected
  console.log('\nTest 1: Invalid URL "invalid-url"');
  try {
    const response = await fetch('http://localhost:3000/api/candidate-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth_token=${await createTestToken(userId)}`
      },
      body: JSON.stringify({
        portfolioUrl: 'invalid-url',
        employmentType: 'open_to_all',
        availabilityStatus: 'available'
      })
    });

    const data = await response.json();

    if (response.status === 400 && data.error === 'Invalid URL format') {
      console.log('✅ PASS: Invalid URL correctly rejected with "Invalid URL format"');
    } else {
      console.log('❌ FAIL: Expected 400 with "Invalid URL format", got:', response.status, data);
    }
  } catch (error) {
    console.log('❌ FAIL: Error making request:', error);
  }

  // Test 2: Valid URL should be accepted
  console.log('\nTest 2: Valid URL "https://valid.com"');
  try {
    const response = await fetch('http://localhost:3000/api/candidate-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth_token=${await createTestToken(userId)}`
      },
      body: JSON.stringify({
        portfolioUrl: 'https://valid.com',
        employmentType: 'open_to_all',
        availabilityStatus: 'available'
      })
    });

    const data = await response.json();

    if (response.status === 201 || response.status === 200) {
      console.log('✅ PASS: Valid URL accepted');
      console.log('  Portfolio URL saved:', data.portfolioUrl);
    } else {
      console.log('❌ FAIL: Expected 200/201, got:', response.status, data);
    }
  } catch (error) {
    console.log('❌ FAIL: Error making request:', error);
  }

  // Test 3: Another invalid URL format
  console.log('\nTest 3: Invalid URL "htp://missing-protocol"');
  try {
    const response = await fetch('http://localhost:3000/api/candidate-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth_token=${await createTestToken(userId)}`
      },
      body: JSON.stringify({
        githubUrl: 'htp://missing-protocol',
        employmentType: 'open_to_all',
        availabilityStatus: 'available'
      })
    });

    const data = await response.json();

    if (response.status === 400 && data.error === 'Invalid URL format') {
      console.log('✅ PASS: Invalid URL (wrong protocol) correctly rejected');
    } else {
      console.log('❌ FAIL: Expected 400 with "Invalid URL format", got:', response.status, data);
    }
  } catch (error) {
    console.log('❌ FAIL: Error making request:', error);
  }

  // Test 4: Empty/null URL should be accepted (optional field)
  console.log('\nTest 4: Empty URL (should be accepted as optional field)');
  try {
    const response = await fetch('http://localhost:3000/api/candidate-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `auth_token=${await createTestToken(userId)}`
      },
      body: JSON.stringify({
        linkedinUrl: '',
        employmentType: 'open_to_all',
        availabilityStatus: 'available'
      })
    });

    const data = await response.json();

    if (response.status === 201 || response.status === 200) {
      console.log('✅ PASS: Empty URL accepted (optional field)');
    } else {
      console.log('❌ FAIL: Expected 200/201, got:', response.status, data);
    }
  } catch (error) {
    console.log('❌ FAIL: Error making request:', error);
  }

  // Cleanup
  console.log('\nStep 3: Cleaning up test data...');
  await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, userId));
  await db.delete(users).where(eq(users.id, userId));
  console.log('✓ Test data cleaned up');

  console.log('\n=== Feature #191 Regression Test Complete ===');
}

// Helper to create a test JWT token
async function createTestToken(userId: number): Promise<string> {
  const { SignJWT } = await import('jose');
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key-change-in-production');

  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);

  return token;
}

// Run the test
testFeature191().catch(console.error);
