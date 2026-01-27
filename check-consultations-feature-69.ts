import { db } from './lib/db/drizzle';
import { consultations } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkConsultations() {
  const userEmail = 'teststudent_feature69_1769512814655@test.com';

  // Check for any consultations for this user
  const userConsultations = await db.select().from(consultations);

  console.log('Total consultations in database:', userConsultations.length);
  console.log('');

  if (userConsultations.length > 0) {
    userConsultations.forEach((c, i) => {
      console.log(`Consultation ${i + 1}:`);
      console.log('  ID:', c.id);
      console.log('  User ID:', c.userId);
      console.log('  Topic:', c.topic);
      console.log('  Status:', c.status);
      console.log('  Date:', c.preferredDate);
      console.log('  Time:', c.preferredTime);
      console.log('  Duration:', c.durationMinutes, 'minutes');
      console.log('  Created:', c.createdAt);
      console.log('');
    });
  } else {
    console.log('No consultations found in database');
  }

  process.exit(0);
}

checkConsultations().catch(console.error);
