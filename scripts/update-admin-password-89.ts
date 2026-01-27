import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function updateAdminPassword() {
  const newPassword = await bcrypt.hash('Admin123!', 10);

  const [admin] = await db
    .update(users)
    .set({ passwordHash: newPassword })
    .where(eq(users.email, 'feature256900@test.com'))
    .returning();

  console.log('✅ Admin password updated');
  console.log('Email: feature256900@test.com');
  console.log('Password: Admin123!');

  process.exit(0);
}

updateAdminPassword().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
