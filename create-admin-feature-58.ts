import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import bcrypt from 'bcryptjs';

async function createAdmin() {
  const email = 'feature58-admin@test.com';
  const password = 'admin123';
  const hashedPassword = await bcrypt.hash(password, 10);

  // Check if user exists
  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    process.stdout.write('User already exists, updating password\n');
    await db.update(users)
      .set({ passwordHash: hashedPassword, role: 'admin', name: 'Feature 58 Admin' })
      .where(eq(users.email, email));
  } else {
    process.stdout.write('Creating new admin user\n');
    await db.insert(users).values({
      email,
      passwordHash: hashedPassword,
      role: 'admin',
      name: 'Feature 58 Admin'
    });
  }

  process.stdout.write('Admin user created: ' + email + ' / ' + password + '\n');
  process.exit(0);
}

import { eq } from 'drizzle-orm';
createAdmin().catch(console.error);
