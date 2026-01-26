import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkAdmin() {
  const admin = await db.select().from(users).where(eq(users.email, 'test-feature-167-admin@example.com'));
  console.log('Admin user:', JSON.stringify(admin, null, 2));

  if (admin.length > 0) {
    console.log('User ID:', admin[0].id);
    console.log('Role:', admin[0].role);
    console.log('Password hash exists:', !!admin[0].passwordHash);
  }
}

checkAdmin();
