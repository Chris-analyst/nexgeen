import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';

async function checkAdmin() {
  try {
    const admin = await db.select().from(users).limit(1);
    console.log('Found admin:', admin[0]?.email, admin[0]?.role);
  } catch (e) {
    console.error('Error:', e);
  }
}

checkAdmin();
