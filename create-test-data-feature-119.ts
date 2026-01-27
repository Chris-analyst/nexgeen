/**
 * Create test data for Feature #119
 * Consultation booking creates records correctly
 */

import { db } from './lib/db/drizzle';
import { users, consultations, activityLogs } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const TEST_USER_EMAIL = 'feature119-test@example.com';
const TEST_USER_PASSWORD = 'testpass123';
const TEST_TOPIC = 'Feature 119 Test Consultation';

async function createTestData() {
  console.log('Creating test data for Feature #119...');

  try {
    // Check if user exists
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, TEST_USER_EMAIL))
      .limit(1);

    let testUser;

    if (existingUsers.length > 0) {
      console.log(`✅ Test user already exists: ${TEST_USER_EMAIL}`);
      testUser = existingUsers[0];
    } else {
      // Create test user
      const hashedPassword = await bcrypt.hash(TEST_USER_PASSWORD, 10);

      const [newUser] = await db
        .insert(users)
        .values({
          email: TEST_USER_EMAIL,
          passwordHash: hashedPassword,
          name: 'Feature 119 Test User',
          role: 'student',
          emailVerified: true,
        })
        .returning();

      testUser = newUser;
      console.log(`✅ Created test user: ${TEST_USER_EMAIL}`);
      console.log(`   Password: ${TEST_USER_PASSWORD}`);
      console.log(`   User ID: ${testUser.id}`);
    }

    // Create a test consultation record (simulating what the webhook would create)
    const testPaymentId = `pi_test_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Check if consultation already exists with this topic
    const existingConsultations = await db
      .select()
      .from(consultations)
      .where(eq(consultations.topic, TEST_TOPIC))
      .limit(1);

    let testConsultation;

    if (existingConsultations.length > 0) {
      console.log(`\n⚠️  Test consultation already exists with topic: "${TEST_TOPIC}"`);
      console.log(`   Deleting existing consultation...`);

      await db
        .delete(consultations)
        .where(eq(consultations.id, existingConsultations[0].id));

      console.log(`   Deleted existing consultation`);
    }

    // Create new test consultation
    const [newConsultation] = await db
      .insert(consultations)
      .values({
        userId: testUser.id,
        type: 'student',
        topic: TEST_TOPIC,
        preferredDate: '2026-02-15',
        preferredTime: '14:00',
        durationMinutes: 30,
        notes: 'Test consultation for feature 119 verification',
        status: 'pending',
        paymentId: testPaymentId,
      })
      .returning();

    testConsultation = newConsultation;

    console.log(`\n✅ Created test consultation:`);
    console.log(`   ID: ${testConsultation.id}`);
    console.log(`   Topic: ${testConsultation.topic}`);
    console.log(`   Type: ${testConsultation.type}`);
    console.log(`   Status: ${testConsultation.status}`);
    console.log(`   Payment ID: ${testConsultation.paymentId}`);

    // Create activity log
    await db.insert(activityLogs).values({
      userId: testUser.id,
      action: 'CONSULTATION_BOOKED',
      entityType: 'consultation',
      entityId: testConsultation.id,
      metadata: {
        topic: testConsultation.topic,
        durationMinutes: testConsultation.durationMinutes.toString(),
        paymentAmount: '50.00',
        stripeSessionId: 'test_session_' + Math.random().toString(36).substring(7),
      },
    });

    console.log(`\n✅ Created activity log entry`);

    console.log('\n' + '='.repeat(80));
    console.log('TEST DATA CREATED SUCCESSFULLY');
    console.log('='.repeat(80));
    console.log('\nLogin Credentials:');
    console.log(`  Email:    ${TEST_USER_EMAIL}`);
    console.log(`  Password: ${TEST_USER_PASSWORD}`);
    console.log('\nTest Consultation:');
    console.log(`  ID:        ${testConsultation.id}`);
    console.log(`  Topic:     ${TEST_TOPIC}`);
    console.log(`  Payment:   ${testPaymentId}`);
    console.log(`  Status:    pending`);
    console.log('\nYou can now use these credentials to test the consultation booking flow.');
    console.log('='.repeat(80));

  } catch (error) {
    console.error('Error creating test data:', error);
    throw error;
  }
}

createTestData()
  .then(() => {
    console.log('\n✅ Test data creation completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test data creation failed:', error);
    process.exit(1);
  });
