import { db } from './lib/db/drizzle.js';
import { consultations, users } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';

async function createOverdueConsultation() {
  // Find or create a test user
  let user = await db.query.users.findFirst({
    where: eq(users.email, 'feature230-test@nexgeen.test'),
  });

  if (!user) {
    // Create test user
    const result = await db.insert(users).values({
      name: 'Feature 230 Test User',
      email: 'feature230-test@nexgeen.test',
      passwordHash: 'test-hash-only',
      role: 'student',
      emailVerified: true,
    }).returning();
    user = result[0];
    console.log('✅ Created test user:', user.email);
  } else {
    console.log('✅ Found existing user:', user.email);
  }

  // Create overdue consultation (date in the past)
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const preferredDate = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD format

  console.log('Creating overdue consultation with date:', preferredDate);

  const consultation = await db.insert(consultations).values({
    userId: user.id,
    type: 'employer',
    topic: 'Career Guidance Session (Overdue Test)',
    preferredDate: preferredDate, // Yesterday
    preferredTime: '10:00 AM',
    durationMinutes: 30,
    status: 'pending',
    notes: 'This is a test consultation for Feature #230 - Overdue Detection',
  }).returning();

  console.log('✅ Created overdue consultation:');
  console.log('   ID:', consultation[0].id);
  console.log('   Topic:', consultation[0].topic);
  console.log('   Preferred Date:', consultation[0].preferredDate);
  console.log('   Status:', consultation[0].status);
  console.log('\n📋 This consultation should appear as OVERDUE in the admin panel');
  console.log('   Navigate to: http://localhost:3000/admin/consultations');
}

createOverdueConsultation().catch(console.error);
