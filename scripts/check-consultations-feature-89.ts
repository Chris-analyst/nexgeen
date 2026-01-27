import { db } from '../lib/db/drizzle';
import { consultations } from '../lib/db/schema';
import { desc } from 'drizzle-orm';

async function checkConsultations() {
  const allConsultations = await db
    .select()
    .from(consultations)
    .orderBy(desc(consultations.createdAt))
    .limit(5);

  console.log('Recent consultations:');
  allConsultations.forEach((c) => {
    console.log(`- ID: ${c.id}`);
    console.log(`  Topic: ${c.topic}`);
    console.log(`  Status: ${c.status}`);
    console.log(`  PaymentID: ${c.paymentId || 'N/A'}`);
    console.log(`  Type: ${c.type}`);
    console.log(`  Duration: ${c.durationMinutes} min`);
    console.log(`  Date: ${c.preferredDate} at ${c.preferredTime}`);
    console.log(`  Created: ${c.createdAt}`);
    console.log('');
  });

  if (allConsultations.length === 0) {
    console.log('No consultations found in database.');
  }
}

checkConsultations()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
