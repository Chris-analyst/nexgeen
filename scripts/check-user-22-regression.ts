import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkUsers() {
  // Check first user
  console.log('=== Checking User 1 (test22-regression-1737876786) ===');
  const user1 = await db.select().from(users).where(eq(users.email, 'test22-regression-1737876786@example.com')).limit(1);
  console.log('User 1 found:', user1.length > 0);
  if (user1.length > 0) {
    console.log('Email verified:', user1[0].emailVerified);
    console.log('User ID:', user1[0].id);
    console.log('Name:', user1[0].name);
  }

  // Check second user
  console.log('\n=== Checking User 2 (test22-regression-v2-1737877100) ===');
  const user2 = await db.select().from(users).where(eq(users.email, 'test22-regression-v2-1737877100@example.com')).limit(1);
  console.log('User 2 found:', user2.length > 0);
  if (user2.length > 0) {
    console.log('Email verified:', user2[0].emailVerified);
    console.log('User ID:', user2[0].id);
    console.log('Name:', user2[0].name);
  }
}

checkUsers().catch(console.error);
