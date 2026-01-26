import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupUser() {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'test-dynamic-188@example.com'))
    .limit(1);

  if (user) {
    await db.delete(users).where(eq(users.id, user.id));
    console.log('✅ Test dynamic user deleted successfully');
  } else {
    console.log('ℹ️ Test dynamic user not found (may already be deleted)');
  }

  process.exit(0);
}

cleanupUser().catch(console.error);
