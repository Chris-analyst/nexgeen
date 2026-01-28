import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function resetAdminPassword() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const [updated] = await db.update(users)
    .set({ passwordHash })
    .where(eq(users.email, 'admin@nexgeen.com'))
    .returning();

  if (updated) {
    console.log('✅ Reset admin password for:', updated.email);
    console.log('New password: password123');
  } else {
    console.log('❌ Admin user not found');
  }

  process.exit(0);
}

resetAdminPassword().catch(console.error);
