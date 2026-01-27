import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function promoteToAdmin() {
  const email = 'feature64admin@test.com';

  console.log(`Looking for user: ${email}`);
  const result = await db.select().from(users).where(eq(users.email, email));

  if (result.length === 0) {
    console.log('❌ User not found!');
    process.exit(1);
  }

  const user = result[0];
  console.log(`Found user: ${user.name}, role: ${user.role}`);

  if (user.role === 'admin') {
    console.log('✅ User is already admin!');
    process.exit(0);
  }

  console.log('Promoting user to admin...');
  await db.update(users)
    .set({ role: 'admin' })
    .where(eq(users.email, email));

  console.log('✅ User promoted to admin successfully!');
}

promoteToAdmin().catch(console.error);
