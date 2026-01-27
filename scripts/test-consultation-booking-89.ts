import { db } from '../lib/db/drizzle';
import { users, consultations } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function testConsultationBooking() {
  console.log('=== Testing Consultation Booking Flow ===\n');

  // Step 1: Find or create a test student user
  console.log('Step 1: Finding test student user...');
  const [testUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature89_test@example.com'))
    .limit(1);

  if (!testUser) {
    console.error('❌ Test user not found. Please create user first.');
    process.exit(1);
  }

  console.log(`✅ Found test user: ${testUser.name} (${testUser.email})`);
  console.log(`   Role: ${testUser.role}`);
  console.log(`   ID: ${testUser.id}\n`);

  // Step 2: Check for existing consultations from this user
  console.log('Step 2: Checking for existing consultations...');
  const existingConsultations = await db
    .select()
    .from(consultations)
    .where(eq(consultations.userId, testUser.id));

  console.log(`✅ Found ${existingConsultations.length} existing consultations`);
  existingConsultations.forEach((c) => {
    console.log(`   - ID: ${c.id}, Status: ${c.status}, Topic: ${c.topic}, PaymentID: ${c.paymentId || 'N/A'}`);
  });
  console.log('');

  // Step 3: Verify consultation schema
  console.log('Step 3: Verifying consultation schema...');
  const latestConsultation = existingConsultations[0];
  if (latestConsultation) {
    console.log('Latest consultation details:');
    console.log(`   ID: ${latestConsultation.id}`);
    console.log(`   User ID: ${latestConsultation.userId}`);
    console.log(`   Type: ${latestConsultation.type}`);
    console.log(`   Topic: ${latestConsultation.topic}`);
    console.log(`   Preferred Date: ${latestConsultation.preferredDate}`);
    console.log(`   Preferred Time: ${latestConsultation.preferredTime}`);
    console.log(`   Duration: ${latestConsultation.durationMinutes} minutes`);
    console.log(`   Status: ${latestConsultation.status}`);
    console.log(`   Payment ID: ${latestConsultation.paymentId || 'N/A'}`);
    console.log(`   Notes: ${latestConsultation.notes || 'N/A'}`);
    console.log(`   Created At: ${latestConsultation.createdAt}`);
    console.log(`   Updated At: ${latestConsultation.updatedAt}`);
    console.log('');

    // Verify status is 'pending' as required by feature #89
    if (latestConsultation.status === 'pending') {
      console.log('✅ Status is correctly set to "pending"');
    } else {
      console.log(`❌ Status is "${latestConsultation.status}" but should be "pending"`);
    }

    // Verify paymentId exists (required for Stripe payment)
    if (latestConsultation.paymentId) {
      console.log(`✅ Payment ID exists: ${latestConsultation.paymentId}`);
    } else {
      console.log('⚠️  No Payment ID (consultation was created without payment)');
    }
  } else {
    console.log('⚠️  No consultations found. Flow will be tested end-to-end via browser.');
  }

  console.log('\n=== Test Complete ===');
  console.log('\nNext steps:');
  console.log('1. Navigate to /consultations');
  console.log('2. Fill out the form (topic, date, time, duration)');
  console.log('3. Click "Continue to Payment"');
  console.log('4. Complete Stripe payment');
  console.log('5. Verify redirect to /consultations/success');
  console.log('6. Verify consultation created in database with status="pending"');
  console.log('7. Verify admin can see consultation in dashboard');
}

testConsultationBooking()
  .then(() => {
    console.log('\n✅ Test completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  });
