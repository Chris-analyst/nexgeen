import { db } from '../../lib/db/drizzle';
import { users } from '../../lib/db/schema';
import { hashPassword } from '../../lib/auth/session';
import { eq } from 'drizzle-orm';

async function createAdmin() {
  const email = 'test-admin-250@example.com';
  const password = 'admin123';
  const passwordHash = await hashPassword(password);

  try {
    const [user] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        role: 'admin',
      })
      .returning();

    console.log('✅ Admin user created:', { id: user.id, email, role: user.role });
  } catch (error: any) {
    if (error.message.includes('unique constraint') || error.code === '23505') {
      console.log('✅ Admin user already exists, updating role...');
      const [user] = await db
        .update(users)
        .set({ role: 'admin' })
        .where(eq(users.email, email))
        .returning();
      console.log('✅ User updated to admin:', { id: user.id, email, role: user.role });
    } else {
      console.error('❌ Error:', error.message);
    }
  }

  process.exit(0);
}

createAdmin();
