import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function ensureAdmin() {
  const email = 'admin-254@example.com';

  // Check if admin exists
  const existing = await db.select().from(users).where(eq(users.email, email));

  if (existing.length > 0) {
    console.log('Admin user already exists:', email);
    process.exit(0);
  }

  // Create admin user
  const bcrypt = await import('bcryptjs');
  const password = await bcrypt.hash('Admin123!', 10);

  await db.insert(users).values({
    email,
    passwordHash: password,
    name: 'Admin User 254',
    role: 'admin',
    emailVerified: true,
  });

  console.log('Created admin user:', email);
  process.exit(0);
}

ensureAdmin().catch(console.error);
