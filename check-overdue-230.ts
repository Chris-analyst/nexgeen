import { db } from './lib/db/drizzle';
import { consultations, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkOverdueConsultation() {
  console.log('Checking overdue consultation for feature #230...');

  const consultation = await db.query.consultations.findFirst({
    where: eq(consultations.topic, 'FEATURE_230_TEST_OVERDUE'),
    with: {
      user: true,
    },
  });

  if (!consultation) {
    console.log('❌ Consultation not found!');
    process.exit(1);
  }

  console.log('✓ Found consultation:');
  console.log(`  ID: ${consultation.id}`);
  console.log(`  Topic: ${consultation.topic}`);
  console.log(`  User: ${consultation.user.name} (${consultation.user.email})`);
  console.log(`  Preferred Date: ${consultation.preferredDate}`);
  console.log(`  Preferred Time: ${consultation.preferredTime}`);
  console.log(`  Status: ${consultation.status}`);
  console.log(`  Created: ${consultation.createdAt}`);

  // Check if it's overdue
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = consultation.preferredDate.split('-').map(Number);
  const preferredDate = new Date(year, month - 1, day);
  preferredDate.setHours(0, 0, 0, 0);

  const isOverdue = preferredDate < today && consultation.status === 'pending';

  console.log('');
  console.log('Overdue check:');
  console.log(`  Today: ${today.toISOString().split('T')[0]}`);
  console.log(`  Preferred Date: ${preferredDate.toISOString().split('T')[0]}`);
  console.log(`  Is Overdue: ${isOverdue ? 'YES ✓' : 'NO ❌'}`);

  process.exit(0);
}

checkOverdueConsultation().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
