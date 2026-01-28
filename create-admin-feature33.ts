import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
  const email = 'admin@feature33.test';
  const password = 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    // Check if user already exists
    const existing = await db.select().from(users).where(eq(users.email, email));

    if (existing.length > 0) {
      console.log('User already exists, deleting and recreating...');
      await db.delete(users).where(eq(users.email, email));
    }

    // Create admin user
    const [newUser] = await db.insert(users).values({
      email,
      passwordHash,
      name: 'Feature 33 Admin',
      role: 'admin',
      emailVerified: true,
    }).returning();

    console.log('Created admin user:', newUser);
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
