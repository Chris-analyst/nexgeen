import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testConsultationPersistence() {
  const userEmail = 'teststudent_feature69_1769524819210@test.com';

  console.log('========================================');
  console.log('FEATURE #69: Consultation booking persists');
  console.log('========================================');
  console.log('');

  // Step 1: Find the test user
  console.log('Step 1: Finding test user...');
  const [user] = await db.select().from(users).where(eq(users.email, userEmail));

  if (!user) {
    console.error('❌ Test user not found!');
    process.exit(1);
  }

  console.log('✅ User found:', user.email);
  console.log('   User ID:', user.id);
  console.log('');

  // Step 2: Create a consultation with unique topic
  const uniqueTopic = `REGRESSION_TEST_F69_${Date.now()}`;
  const consultationData = {
    userId: user.id,
    type: 'student',
    topic: uniqueTopic,
    preferredDate: '2026-02-15',
    preferredTime: '10:00 AM',
    durationMinutes: 30,
    notes: 'Regression test for Feature #69',
    status: 'pending' as const,
  };

  console.log('Step 2: Creating consultation...');
  console.log('   Topic:', uniqueTopic);
  console.log('   Date: 2026-02-15');
  console.log('   Time: 10:00 AM');
  console.log('   Duration: 30 minutes');
  console.log('   Status: pending');
  console.log('');

  try {
    const [consultation] = await db
      .insert(consultations)
      .values(consultationData)
      .returning();

    console.log('✅ Consultation created successfully!');
    console.log('   Consultation ID:', consultation.id);
    console.log('');

    // Step 3: Verify the consultation was persisted
    console.log('Step 3: Verifying consultation persistence...');
    const [savedConsultation] = await db
      .select()
      .from(consultations)
      .where(eq(consultations.id, consultation.id));

    if (!savedConsultation) {
      console.error('❌ Consultation not found in database!');
      process.exit(1);
    }

    console.log('✅ Consultation persisted to database!');
    console.log('');

    // Step 4: Verify all fields match
    console.log('Step 4: Verifying consultation data...');
    const checks = [
      ['User ID', savedConsultation.userId, user.id],
      ['Topic', savedConsultation.topic, uniqueTopic],
      ['Preferred Date', savedConsultation.preferredDate, '2026-02-15'],
      ['Preferred Time', savedConsultation.preferredTime, '10:00 AM'],
      ['Duration', savedConsultation.durationMinutes, 30],
      ['Status', savedConsultation.status, 'pending'],
      ['Type', savedConsultation.type, 'student'],
    ];

    let allPassed = true;
    checks.forEach(([field, actual, expected]) => {
      const passed = actual === expected;
      allPassed = allPassed && passed;
      console.log(`   ${passed ? '✅' : '❌'} ${field}: ${actual} ${passed ? '==' : '!='} ${expected}`);
    });

    console.log('');

    if (allPassed) {
      console.log('========================================');
      console.log('✅ FEATURE #69: ALL CHECKS PASSED');
      console.log('========================================');
      console.log('');
      console.log('Consultation booking persists correctly!');
      console.log('- Consultation created with unique topic');
      console.log('- All fields saved to database');
      console.log('- Status set to "pending"');
      console.log('- Data integrity verified');
      console.log('');

      // Cleanup: Delete the test consultation
      console.log('Cleanup: Deleting test consultation...');
      await db.delete(consultations).where(eq(consultations.id, consultation.id));
      console.log('✅ Test consultation deleted');
      console.log('');

      process.exit(0);
    } else {
      console.error('❌ Some checks failed!');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error creating consultation:', error);
    process.exit(1);
  }
}

testConsultationPersistence().catch(console.error);
