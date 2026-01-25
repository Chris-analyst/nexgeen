import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function publishTestProgram() {
  await db
    .update(programs)
    .set({ isPublished: true, self_paced_price: '99.00' })
    .where(eq(programs.title, 'Feature 153 Test Program 1769363502443'));

  console.log('✅ Test program published and price set to $99');
}

publishTestProgram().catch(console.error);
