import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createOverdueConsultation() {
  console.log('Creating overdue consultation for feature #230...');

  // Find or create a test user
  let user = await db.query.users.findFirst({
    where: eq(users.email, 'feature_230_test@example.com'),
  });

  if (!user) {
    console.log('Creating test user...');
    const [newUser] = await db
      .insert(users)
      .values({
        name: 'Feature 230 Test User',
        email: 'feature_230_test@example.com',
        passwordHash: 'dummy_hash',
        role: 'student',
      })
      .returning();
    user = newUser;
    console.log(`✓ Created test user: ${user.id}`);
  } else {
    console.log(`✓ Found existing test user: ${user.id}`);
  }

  // Calculate a date in the past (3 days ago)
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 3);
  const pastDateStr = pastDate.toISOString().split('T')[0];

  console.log(`Creating consultation with past date: ${pastDateStr}`);

  // Create consultation with past date
  const [consultation] = await db
    .insert(consultations)
    .values({
      userId: user.id,
      type: 'student',
      topic: 'FEATURE_230_TEST_OVERDUE',
      preferredDate: pastDateStr,
      preferredTime: '10:00',
      durationMinutes: 30,
      status: 'pending', // Should be detected as overdue
      notes: 'This consultation has a past preferred date and should be marked as overdue',
    })
    .returning();

  console.log('✓ Created overdue consultation:');
  console.log(`  ID: ${consultation.id}`);
  console.log(`  Topic: ${consultation.topic}`);
  console.log(`  Preferred Date: ${consultation.preferredDate} (3 days ago)`);
  console.log(`  Status: ${consultation.status}`);
  console.log('');
  console.log('This consultation should now appear as OVERDUE in the admin consultations page.');

  process.exit(0);
}

createOverdueConsultation().catch((error) => {
  console.error('Error creating overdue consultation:', error);
  process.exit(1);
});
