import { db } from './lib/db/drizzle';
import { consultations } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkConsultations() {
  const results = await db.query.consultations.findMany({
    where: eq(consultations.topic, 'Test future date validation - feature 190')
  });

  console.log('Found consultations:', results.length);
  results.forEach(c => {
    console.log(`- ID: ${c.id}, Date: ${c.preferredDate}, Topic: ${c.topic}`);
  });
}

checkConsultations().then(() => process.exit(0));
