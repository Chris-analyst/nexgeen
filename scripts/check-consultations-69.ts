import { db } from '../lib/db/drizzle';
import { consultations, users } from '../lib/db/schema';
import { desc, eq } from 'drizzle-orm';

async function checkConsultations() {
  console.log('Checking existing consultations...\n');

  const allConsultations = await db
    .select({
      id: consultations.id,
      topic: consultations.topic,
      type: consultations.type,
      status: consultations.status,
      preferredDate: consultations.preferredDate,
      preferredTime: consultations.preferredTime,
      userEmail: users.email,
      userName: users.name,
    })
    .from(consultations)
    .leftJoin(users, eq(consultations.userId, users.id))
    .orderBy(desc(consultations.createdAt))
    .limit(10);

  console.log(`Total consultations found: ${allConsultations.length}\n`);

  allConsultations.forEach((c) => {
    console.log(`ID: ${c.id}`);
    console.log(`  Topic: ${c.topic}`);
    console.log(`  Type: ${c.type}`);
    console.log(`  Status: ${c.status}`);
    console.log(`  Date: ${c.preferredDate} at ${c.preferredTime}`);
    console.log(`  User: ${c.userName || 'Unknown'} (${c.userEmail || 'Unknown'})`);
    console.log('');
  });

  process.exit(0);
}

checkConsultations().catch(console.error);
